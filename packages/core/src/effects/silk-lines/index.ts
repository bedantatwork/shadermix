import { parseColor } from "../../runtime/color.js";
import { createShaderEffect } from "../../runtime/create-shader-effect.js";
import type { GLContext } from "../../runtime/gl.js";
import type { OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import fragmentSource from "./silk-lines.frag.glsl";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

const UNIFORM_NAMES = [
  "uColorA",
  "uColorB",
  "uColorC",
  "uSpeed",
  "uColorSpeed",
  "uLineCount",
  "uLineWidth",
  "uGlow",
  "uWarp",
  "uRotation",
  "uMouseInfluence",
  "uPixelRatio",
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
  gl.uniform1f(uniforms.uColorSpeed ?? null, options.colorSpeed);
  gl.uniform1f(uniforms.uLineCount ?? null, Math.round(options.lineCount));
  gl.uniform1f(uniforms.uLineWidth ?? null, options.lineWidth);
  gl.uniform1f(uniforms.uGlow ?? null, options.glow);
  gl.uniform1f(uniforms.uWarp ?? null, options.warp);
  gl.uniform1f(uniforms.uRotation ?? null, options.rotation);
  gl.uniform1f(uniforms.uMouseInfluence ?? null, options.mouseInfluence);
  // Line width is given in CSS px; convert using the canvas's real backing ratio
  // (the runtime caps DPR, so window.devicePixelRatio would be wrong).
  const canvas = gl.canvas as HTMLCanvasElement;
  const ratio = canvas.clientWidth > 0 ? gl.drawingBufferWidth / canvas.clientWidth : 1;
  gl.uniform1f(uniforms.uPixelRatio ?? null, ratio);
}

function cssFallback(options: OptionsFromSchema<typeof schema>): string {
  const [a] = options.colors;
  return `repeating-linear-gradient(${-options.rotation}deg, ${a} 0 1px, transparent 1px 8px), #0b0b0b`;
}

export function createSilkLines(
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

registerEffect(slug, createSilkLines, schema);
