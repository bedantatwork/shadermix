import { parseColor } from "../../runtime/color.js";
import { createShaderEffect, type FrameInfo } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./halftone-horizon.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const UNIFORM_NAMES = [
  "uColorA",
  "uColorB",
  "uColorC",
  "uColorD",
  "uColorE",
  "uBackground",
  "uDotSize",
  "uHorizon",
  "uSpeed",
  "uMouseInfluence",
  "uPixelRatio",
] as const;

const COLOR_UNIFORMS = ["uColorA", "uColorB", "uColorC", "uColorD", "uColorE"] as const;

/** Fraction of the remaining distance the eased pointer covers per 60 fps frame (heavy, so the planet tilts gently). */
const POINTER_EASE = 0.05;

// The halftone is mixed and dithered in sRGB so the inks match the picked hex values;
// parseColor returns linear light, so convert back exactly.
const toSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function setSrgb(gl: GLContext, location: WebGLUniformLocation | null, color: string): void {
  const [r, g, b] = parseColor(color);
  gl.uniform3f(location, toSrgb(r), toSrgb(g), toSrgb(b));
}

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const [rim, band, cyan, blue, deep] = options.colors;
  return `radial-gradient(140% 90% at 42% 140%, ${deep} 40%, ${blue} 52%, ${cyan} 58%, ${band} 63%, ${rim} 66%, ${options.background} 72%)`;
}

export function createHalftoneHorizon(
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
    setSrgb(gl, uniforms.uBackground ?? null, opts.background);
    gl.uniform1f(uniforms.uDotSize ?? null, Math.round(opts.dotSize));
    gl.uniform1f(uniforms.uHorizon ?? null, opts.horizon);
    gl.uniform1f(uniforms.uSpeed ?? null, opts.speed);
    gl.uniform1f(uniforms.uMouseInfluence ?? null, opts.mouseInfluence);
    gl.uniform1f(uniforms.uPixelRatio ?? null, frame.pixelRatio);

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

registerEffect(slug, createHalftoneHorizon, schema);
