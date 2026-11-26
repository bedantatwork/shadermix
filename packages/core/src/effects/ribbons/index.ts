import { parseColor } from "../../runtime/color.js";
import { createShaderEffect } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./ribbons.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const UNIFORM_NAMES = [
  "uColorA",
  "uColorB",
  "uColorC",
  "uSpeed",
  "uCount",
  "uThickness",
  "uBend",
  "uSoftness",
  "uRotation",
  "uGrain",
  "uMouseInfluence",
] as const;

function applyUniforms(
  gl: GLContext,
  uniforms: Record<string, WebGLUniformLocation | null>,
  options: OptionsFromSchema<typeof schema>,
): void {
  const [r0, g0, b0] = parseColor(options.colors[0] ?? "#000000");
  const [r1, g1, b1] = parseColor(options.colors[1] ?? "#000000");
  const [r2, g2, b2] = parseColor(options.colors[2] ?? "#000000");
  gl.uniform3f(uniforms.uColorA ?? null, r0, g0, b0);
  gl.uniform3f(uniforms.uColorB ?? null, r1, g1, b1);
  gl.uniform3f(uniforms.uColorC ?? null, r2, g2, b2);
  gl.uniform1f(uniforms.uSpeed ?? null, options.speed);
  gl.uniform1f(uniforms.uCount ?? null, Math.round(options.count));
  gl.uniform1f(uniforms.uThickness ?? null, options.thickness);
  gl.uniform1f(uniforms.uBend ?? null, options.bend);
  gl.uniform1f(uniforms.uSoftness ?? null, options.softness);
  gl.uniform1f(uniforms.uRotation ?? null, options.rotation);
  gl.uniform1f(uniforms.uGrain ?? null, options.grain);
  gl.uniform1f(uniforms.uMouseInfluence ?? null, options.mouseInfluence);
}

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const [a, b, c] = options.colors;
  return `linear-gradient(${90 + options.rotation}deg, transparent 10%, ${a} 35%, ${b} 50%, ${c} 65%, transparent 90%)`;
}

export function createRibbons(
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

registerEffect(slug, createRibbons, schema);
