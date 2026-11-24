// Off-screen render targets for multi-pass effects (simulations). Half-float
// textures so values can be negative and exceed 1 — needed for velocity and
// pressure fields. Returns null wherever the GPU can't render to them, so the
// effect falls back to CSS rather than drawing garbage.
import type { GLContext } from "./gl.js";

export interface FloatFormat {
  internalFormat: number;
  format: number;
  type: number;
  /** Whether half-float textures can be sampled with linear filtering. */
  linear: boolean;
}

export interface RenderTarget {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

/** Two targets that swap each step: read from one, write to the other. */
export interface DoubleTarget {
  read: RenderTarget;
  write: RenderTarget;
  swap(): void;
}

function isWebGL2(gl: GLContext): gl is WebGL2RenderingContext {
  return typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
}

export function getHalfFloatFormat(gl: GLContext): FloatFormat | null {
  if (isWebGL2(gl)) {
    const renderable =
      gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
    if (!renderable) return null;
    return { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, linear: true };
  }
  const halfFloat = gl.getExtension("OES_texture_half_float");
  if (!halfFloat) return null;
  const linear = gl.getExtension("OES_texture_half_float_linear") !== null;
  return { internalFormat: gl.RGBA, format: gl.RGBA, type: halfFloat.HALF_FLOAT_OES, linear };
}

export function createRenderTarget(
  gl: GLContext,
  width: number,
  height: number,
  format: FloatFormat,
): RenderTarget | null {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) return null;

  const filter = format.linear ? gl.LINEAR : gl.NEAREST;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    format.internalFormat,
    width,
    height,
    0,
    format.format,
    format.type,
    null,
  );

  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (complete) {
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  if (!complete) {
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    return null;
  }
  return { texture, framebuffer, width, height };
}

export function createDoubleTarget(
  gl: GLContext,
  width: number,
  height: number,
  format: FloatFormat,
): DoubleTarget | null {
  const a = createRenderTarget(gl, width, height, format);
  const b = createRenderTarget(gl, width, height, format);
  if (!a || !b) {
    if (a) deleteRenderTarget(gl, a);
    if (b) deleteRenderTarget(gl, b);
    return null;
  }
  const pair: DoubleTarget = {
    read: a,
    write: b,
    swap() {
      const read = pair.read;
      pair.read = pair.write;
      pair.write = read;
    },
  };
  return pair;
}

export function deleteRenderTarget(gl: GLContext, target: RenderTarget): void {
  gl.deleteFramebuffer(target.framebuffer);
  gl.deleteTexture(target.texture);
}
