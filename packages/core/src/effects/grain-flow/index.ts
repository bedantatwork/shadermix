import { parseColor } from "../../runtime/color.js";
import { createShaderEffect, type FrameInfo } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./grain-flow.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const UNIFORM_NAMES = [
  "uColorA",
  "uColorB",
  "uColorC",
  "uColorD",
  "uSpeed",
  "uScale",
  "uWarp",
  "uGrain",
  "uMouseInfluence",
] as const;

const COLOR_UNIFORMS = ["uColorA", "uColorB", "uColorC", "uColorD"] as const;

/** Fraction of the remaining distance the eased pointer covers per 60 fps frame (as in the design preview). */
const POINTER_EASE = 0.06;

// The gradient is blended in sRGB so it matches the picked hex values;
// parseColor returns linear light, so convert back exactly.
const toSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function setSrgb(gl: GLContext, location: WebGLUniformLocation | null, color: string): void {
  const [r, g, b] = parseColor(color);
  gl.uniform3f(location, toSrgb(r), toSrgb(g), toSrgb(b));
}

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const [deep, mid, mid2, light] = options.colors;
  return `radial-gradient(80% 70% at 30% 30%, ${mid2}, transparent 60%), radial-gradient(70% 60% at 75% 70%, ${mid}, transparent 60%), radial-gradient(40% 40% at 70% 25%, ${light}, transparent 70%), ${deep}`;
}

export function createGrainFlow(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  // Per-instance eased pointer, starting centred like the runtime's default.
  const eased = { x: 0.5, y: 0.5 };

  function applyUniforms(
    gl: GLContext,
    uniforms: Record<string, WebGLUniformLocation | null>,
    opts: OptionsFromSchema<typeof schema>,
    frame: FrameInfo,
  ): void {
    COLOR_UNIFORMS.forEach((u, i) => setSrgb(gl, uniforms[u] ?? null, opts.colors[i] ?? "#000000"));
    gl.uniform1f(uniforms.uSpeed ?? null, opts.speed);
    gl.uniform1f(uniforms.uScale ?? null, opts.scale);
    gl.uniform1f(uniforms.uWarp ?? null, opts.warp);
    gl.uniform1f(uniforms.uGrain ?? null, opts.grain);
    gl.uniform1f(uniforms.uMouseInfluence ?? null, opts.mouseInfluence);

    const k = frame.animating ? 1 - (1 - POINTER_EASE) ** (frame.dt * 60) : 1;
    eased.x += (frame.pointer.x - eased.x) * k;
    eased.y += (frame.pointer.y - eased.y) * k;
    gl.uniform2f(uniforms.uMouse ?? null, eased.x, eased.y);
  }

  return createShaderEffect(target, options, {
    schema,
    fragmentSource,
    uniformNames: UNIFORM_NAMES,
    applyUniforms,
    cssFallback,
  });
}

registerEffect(slug, createGrainFlow, schema);
