// Adapted from "Neuro Noise" by Ksenia Kondrashova (MIT) — see CREDITS.md.
import { parseColor } from "../../runtime/color.js";
import { createShaderEffect, type FrameInfo } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./neuro-noise.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const UNIFORM_NAMES = ["uColor", "uSpeed", "uMouseInfluence"] as const;

/** Fraction of the remaining distance the eased pointer covers per 60 fps frame (as in the pen). */
const POINTER_EASE = 0.2;

// The shader normalises the colour, so hue depends on the exact channel ratios. The
// original pen uploads sRGB values; parseColor returns linear light, so convert back
// to keep the colour the designer picked.
const toSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const c = options.color;
  return `radial-gradient(45% 40% at 30% 20%, color-mix(in srgb, ${c} 35%, transparent), transparent 70%), radial-gradient(40% 40% at 80% 75%, color-mix(in srgb, ${c} 30%, transparent), transparent 70%)`;
}

export function createNeuroNoise(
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
    const [r, g, b] = parseColor(opts.color);
    gl.uniform3f(uniforms.uColor ?? null, toSrgb(r), toSrgb(g), toSrgb(b));
    gl.uniform1f(uniforms.uSpeed ?? null, opts.speed);
    gl.uniform1f(uniforms.uMouseInfluence ?? null, opts.mouseInfluence);

    // Framerate-independent version of the pen's `pos += (target - pos) * 0.2` per frame.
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

registerEffect(slug, createNeuroNoise, schema);
