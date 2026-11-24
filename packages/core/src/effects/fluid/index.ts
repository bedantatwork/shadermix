// fluid — a glowing liquid that swirls under the cursor, coloured by how fast it flows.
// A small "stable fluids" solver (Stam 1999) on half-float render targets:
// advect → push → divergence → pressure (Jacobi) → subtract gradient → display.
import { parseColor } from "../../runtime/color.js";
import {
  createEffectHost,
  type EffectRenderer,
  type FrameInfo,
} from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import {
  createShaderProgram,
  drawFullscreenQuad,
  type ShaderProgram,
} from "../../runtime/program.js";
import {
  createDoubleTarget,
  createRenderTarget,
  deleteRenderTarget,
  getHalfFloatFormat,
  type DoubleTarget,
  type RenderTarget,
} from "../../runtime/render-target.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import advectSource from "./fluid-advect.frag.glsl";
import divergenceSource from "./fluid-divergence.frag.glsl";
import displaySource from "./fluid-display.frag.glsl";
import gradientSource from "./fluid-gradient.frag.glsl";
import pressureSource from "./fluid-pressure.frag.glsl";
import pushSource from "./fluid-push.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

type Options = OptionsFromSchema<typeof schema>;

/** Converts flow speed (simulation heights per second) to the display's 0–1 ramp. */
const SPEED_TO_COLOR = 2.2;
/** Cursor force multiplier at force = 1. */
const PUSH_STRENGTH = 0.6;
/** Seconds after the last real cursor movement before the idle drift takes over. */
const IDLE_SECONDS = 2.5;
/** Steps simulated up front for a static frame (reduced motion), so it isn't empty. */
const WARMUP_STEPS = 150;

interface Sim {
  width: number;
  height: number;
  velocity: DoubleTarget;
  pressure: DoubleTarget;
  divergence: RenderTarget;
}

function createFluidRenderer(gl: GLContext): EffectRenderer<typeof schema> | null {
  const format = getHalfFloatFormat(gl);
  if (!format) return null;

  const make = (source: string, uniforms: string[]) =>
    createShaderProgram(gl, source, ["uTexel", ...uniforms]);
  const advect = make(advectSource, ["uVelocity", "uDt", "uDecay"]);
  const push = make(pushSource, [
    "uVelocity",
    "uAspect",
    "uRadius",
    "uPointA",
    "uForceA",
    "uPointB",
    "uForceB",
  ]);
  const divergence = make(divergenceSource, ["uVelocity"]);
  const pressure = make(pressureSource, ["uPressure", "uDivergence"]);
  const gradient = make(gradientSource, ["uVelocity", "uPressure"]);
  const display = createShaderProgram(gl, displaySource, [
    "uVelocity",
    "uResolution",
    "uSpeedScale",
    "uColorA",
    "uColorB",
    "uColorC",
  ]);
  const programs = [advect, push, divergence, pressure, gradient, display];
  if (programs.some((p) => p === null)) {
    for (const p of programs) if (p) gl.deleteProgram(p.program);
    return null;
  }
  // Non-null after the check above.
  const passes = {
    advect: advect!,
    push: push!,
    divergence: divergence!,
    pressure: pressure!,
    gradient: gradient!,
    display: display!,
  };

  let sim: Sim | null = null;
  let warmedUp = false;

  // Idle drift: a virtual cursor on a slow looping path.
  let driftTime = 0;
  let driftWeight = 1;
  let lastDrift: [number, number] | null = null;
  let lastInteraction = -Infinity;

  function freeSim(): void {
    if (!sim) return;
    for (const t of [
      sim.velocity.read,
      sim.velocity.write,
      sim.pressure.read,
      sim.pressure.write,
    ]) {
      deleteRenderTarget(gl, t);
    }
    deleteRenderTarget(gl, sim.divergence);
    sim = null;
  }

  function ensureSim(frame: FrameInfo, options: Options): Sim | null {
    const scale = options.resolution / frame.pixelRatio;
    const width = Math.max(16, Math.round(frame.width * scale));
    const height = Math.max(16, Math.round(frame.height * scale));
    if (sim && sim.width === width && sim.height === height) return sim;

    freeSim();
    const velocity = createDoubleTarget(gl, width, height, format!);
    const pressureTarget = createDoubleTarget(gl, width, height, format!);
    const divergenceTarget = createRenderTarget(gl, width, height, format!);
    if (!velocity || !pressureTarget || !divergenceTarget) return null;
    sim = { width, height, velocity, pressure: pressureTarget, divergence: divergenceTarget };
    return sim;
  }

  function use(pass: ShaderProgram, target: RenderTarget | null, s: Sim): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    if (target) gl.viewport(0, 0, target.width, target.height);
    gl.useProgram(pass.program);
    pass.bindQuad();
    gl.uniform2f(pass.uniforms.uTexel ?? null, 1 / s.width, 1 / s.height);
  }

  function texture(pass: ShaderProgram, name: string, unit: number, target: RenderTarget): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.uniform1i(pass.uniforms[name] ?? null, unit);
  }

  /** Path of the idle drift in UV space: two incommensurate loops, so it never visibly repeats. */
  function driftPoint(t: number): [number, number] {
    return [
      0.5 + 0.34 * Math.sin(t * 0.9 + 0.6 * Math.sin(t * 0.37)),
      0.5 + 0.3 * Math.sin(t * 1.27 + 1.7 + 0.5 * Math.cos(t * 0.53)),
    ];
  }

  function step(
    s: Sim,
    dt: number,
    options: Options,
    aspect: number,
    pointer: FrameInfo["pointer"] | null,
    time: number,
  ): void {
    // --- forces: real cursor (A) and idle drift (B), as velocities in cells/second
    let pointA: [number, number] = [0, 0];
    let forceA: [number, number] = [0, 0];
    if (pointer && pointer.inside && (pointer.dx !== 0 || pointer.dy !== 0)) {
      lastInteraction = time;
      const k = (options.force * PUSH_STRENGTH) / dt;
      pointA = [pointer.x, pointer.y];
      forceA = [pointer.dx * s.width * k, pointer.dy * s.height * k];
    }

    let pointB: [number, number] = [0, 0];
    let forceB: [number, number] = [0, 0];
    const idle = time - lastInteraction > IDLE_SECONDS;
    driftWeight = Math.min(1, Math.max(0, driftWeight + (idle ? dt : -dt * 3)));
    if (options.autoDemo && options.autoSpeed > 0 && driftWeight > 0) {
      driftTime += dt * options.autoSpeed;
      const p = driftPoint(driftTime);
      if (lastDrift) {
        const k = (options.force * PUSH_STRENGTH * driftWeight) / dt;
        pointB = p;
        forceB = [(p[0] - lastDrift[0]) * s.width * k, (p[1] - lastDrift[1]) * s.height * k];
      }
      lastDrift = p;
    } else {
      lastDrift = null;
    }

    // --- advect: move velocity along itself; persistence sets how fast it fades
    const fadeRate = 4 - 3.85 * options.persistence;
    use(passes.advect, s.velocity.write, s);
    texture(passes.advect, "uVelocity", 0, s.velocity.read);
    gl.uniform1f(passes.advect.uniforms.uDt ?? null, dt);
    gl.uniform1f(passes.advect.uniforms.uDecay ?? null, Math.exp(-fadeRate * dt));
    drawFullscreenQuad(gl);
    s.velocity.swap();

    // --- push
    if (forceA[0] || forceA[1] || forceB[0] || forceB[1]) {
      const u = passes.push.uniforms;
      use(passes.push, s.velocity.write, s);
      texture(passes.push, "uVelocity", 0, s.velocity.read);
      gl.uniform1f(u.uAspect ?? null, aspect);
      gl.uniform1f(u.uRadius ?? null, options.radius);
      gl.uniform2f(u.uPointA ?? null, pointA[0], pointA[1]);
      gl.uniform2f(u.uForceA ?? null, forceA[0], forceA[1]);
      gl.uniform2f(u.uPointB ?? null, pointB[0], pointB[1]);
      gl.uniform2f(u.uForceB ?? null, forceB[0], forceB[1]);
      drawFullscreenQuad(gl);
      s.velocity.swap();
    }

    // --- project: make the field divergence-free (this is what turns pushes into swirls)
    use(passes.divergence, s.divergence, s);
    texture(passes.divergence, "uVelocity", 0, s.velocity.read);
    drawFullscreenQuad(gl);

    const iterations = Math.round(options.iterations);
    for (let i = 0; i < iterations; i++) {
      use(passes.pressure, s.pressure.write, s);
      texture(passes.pressure, "uPressure", 0, s.pressure.read);
      texture(passes.pressure, "uDivergence", 1, s.divergence);
      drawFullscreenQuad(gl);
      s.pressure.swap();
    }

    use(passes.gradient, s.velocity.write, s);
    texture(passes.gradient, "uVelocity", 0, s.velocity.read);
    texture(passes.gradient, "uPressure", 1, s.pressure.read);
    drawFullscreenQuad(gl);
    s.velocity.swap();
  }

  return {
    render(frame, options) {
      const s = ensureSim(frame, options);
      if (!s) return;
      const aspect = frame.width / Math.max(frame.height, 1);
      gl.disable(gl.BLEND);

      if (frame.animating) {
        step(s, frame.dt, options, aspect, frame.pointer, frame.time);
      } else if (!warmedUp) {
        // A static frame (e.g. reduced motion) still shows a settled swirl, not an empty canvas.
        const settled = { ...options, autoDemo: true, autoSpeed: Math.max(options.autoSpeed, 0.5) };
        for (let i = 0; i < WARMUP_STEPS; i++) {
          step(s, 1 / 60, settled, aspect, null, frame.time + IDLE_SECONDS + i / 60);
        }
      }
      warmedUp = true;

      // --- display
      const d = passes.display;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, frame.width, frame.height);
      gl.useProgram(d.program);
      d.bindQuad();
      texture(d, "uVelocity", 0, s.velocity.read);
      gl.uniform2f(d.uniforms.uResolution ?? null, frame.width, frame.height);
      gl.uniform1f(d.uniforms.uSpeedScale ?? null, (options.intensity * SPEED_TO_COLOR) / s.height);
      const colors = [0, 1, 2].map((i) => parseColor(options.colors[i] ?? "#000000"));
      for (const [i, name] of ["uColorA", "uColorB", "uColorC"].entries()) {
        const [r, g, b] = colors[i]!;
        gl.uniform3f(d.uniforms[name] ?? null, r, g, b);
      }
      drawFullscreenQuad(gl);
    },
    dispose() {
      freeSim();
      for (const p of Object.values(passes)) gl.deleteProgram(p.program);
    },
  };
}

function cssFallback(options: Options): string {
  const [a, b, c] = options.colors;
  return `radial-gradient(ellipse at 30% 40%, ${b ?? a} 0%, transparent 55%), radial-gradient(ellipse at 70% 65%, ${c ?? a} 0%, transparent 50%), ${a ?? "#000"}`;
}

export function createFluid(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  return createEffectHost(target, options, {
    schema,
    createRenderer: (gl) => createFluidRenderer(gl),
    cssFallback,
  });
}

registerEffect(slug, createFluid, schema);
