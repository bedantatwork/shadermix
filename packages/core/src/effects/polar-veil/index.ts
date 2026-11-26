// Adapted from "Aurora Borealis" by Alexander Nemankov (MIT) — see CREDITS.md.
import { parseColor } from "../../runtime/color.js";
import { createShaderEffect } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./polar-veil.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const COLOR_UNIFORMS = ["uColorA", "uColorB", "uColorC", "uColorD", "uColorE"] as const;
const UNIFORM_NAMES = [...COLOR_UNIFORMS, "uDirection"] as const;

/** CSS gradient angle pointing away from the source edge. */
const FALLBACK_ANGLE: Record<string, number> = { bottom: 0, top: 180, left: 90, right: 270 };

function applyUniforms(
  gl: GLContext,
  uniforms: Record<string, WebGLUniformLocation | null>,
  options: OptionsFromSchema<typeof schema>,
): void {
  COLOR_UNIFORMS.forEach((name, i) => {
    const [r, g, b] = parseColor(options.colors[i] ?? "#000000");
    gl.uniform3f(uniforms[name] ?? null, r, g, b);
  });
  const index = schema.direction.options.indexOf(options.direction as never);
  gl.uniform1f(uniforms.uDirection ?? null, Math.max(0, index));
}

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const [a, b, c] = options.colors;
  const angle = FALLBACK_ANGLE[options.direction] ?? 0;
  return `linear-gradient(${angle}deg, color-mix(in srgb, ${a} 45%, transparent) 0%, color-mix(in srgb, ${b} 30%, transparent) 35%, color-mix(in srgb, ${c} 15%, transparent) 60%, transparent 85%)`;
}

export function createPolarVeil(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  return createShaderEffect(target, options, {
    schema,
    fragmentSource,
    uniformNames: UNIFORM_NAMES,
    applyUniforms,
    cssFallback,
  });
}

registerEffect(slug, createPolarVeil, schema);
