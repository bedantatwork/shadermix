import type { EffectInstance } from "../effects/registry.js";
import { createGLContext, type GLContext } from "./gl.js";
import { createShaderProgram, drawFullscreenQuad } from "./program.js";
import { scheduleFrame, unscheduleFrame } from "./scheduler.js";
import { normalizeOptions, type OptionsFromSchema, type Schema } from "./schema.js";

/** Pointer position over the canvas in UV space (0–1, y up), plus movement since the last frame. */
export interface PointerState {
  x: number;
  y: number;
  dx: number;
  dy: number;
  inside: boolean;
}

export interface FrameInfo {
  /** Seconds since the effect first drew. */
  time: number;
  /** Seconds since the previous frame, capped so a stall can't blow up a simulation. */
  dt: number;
  /** Drawing-buffer size in device pixels. */
  width: number;
  height: number;
  pixelRatio: number;
  pointer: PointerState;
  /** False when this is a single static frame (reduced motion, paused, off-screen). */
  animating: boolean;
}

/** Draws an effect. Single-pass effects use one; multi-pass effects (fluid) bring their own. */
export interface EffectRenderer<S extends Schema> {
  render(frame: FrameInfo, options: OptionsFromSchema<S>): void;
  dispose?(): void;
}

export interface EffectHostConfig<S extends Schema> {
  schema: S;
  /** Returns null when the GPU can't run this effect — the host then shows `cssFallback`. */
  createRenderer(gl: GLContext, options: OptionsFromSchema<S>): EffectRenderer<S> | null;
  /** CSS gradient used when WebGL is unavailable or the context is permanently lost. */
  cssFallback(options: OptionsFromSchema<S>): string;
}

export interface ShaderEffectConfig<S extends Schema> {
  schema: S;
  fragmentSource: string;
  /** Effect-specific uniform names, beyond the standard uTime/uResolution/uMouse. */
  uniformNames?: readonly string[];
  /**
   * Sets effect-specific uniforms each frame from the current options. Runs after the
   * standard uniforms, so an effect may override uMouse (e.g. to smooth the pointer).
   */
  applyUniforms(
    gl: GLContext,
    uniforms: Record<string, WebGLUniformLocation | null>,
    options: OptionsFromSchema<S>,
    frame: FrameInfo,
  ): void;
  /** CSS gradient used when WebGL is unavailable or the context is permanently lost. */
  cssFallback(options: OptionsFromSchema<S>): string;
}

const MAX_RECOMMENDED_CONTEXTS = 8;
const MAX_FRAME_SECONDS = 1 / 20;
let liveContextCount = 0;
let warnedTooManyContexts = false;

function resolveCanvas(target: HTMLCanvasElement | HTMLElement): {
  canvas: HTMLCanvasElement;
  owned: boolean;
} {
  if (target instanceof HTMLCanvasElement) {
    return { canvas: target, owned: false };
  }

  const canvas = document.createElement("canvas");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.zIndex = "0";
  canvas.style.pointerEvents = "none";
  canvas.style.width = "100%";
  canvas.style.height = "100%";

  if (getComputedStyle(target).position === "static") {
    target.style.position = "relative";
  }
  target.insertBefore(canvas, target.firstChild);
  return { canvas, owned: true };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Everything an effect needs around its renderer: canvas, context, DPR-capped
 * resize, off-screen / hidden-tab / reduced-motion pausing, pointer tracking,
 * context loss and the CSS fallback, and the update/play/pause/destroy API.
 */
export function createEffectHost<S extends Schema>(
  target: HTMLCanvasElement | HTMLElement,
  rawOptions: Record<string, unknown> | undefined,
  config: EffectHostConfig<S>,
): EffectInstance {
  const { canvas, owned } = resolveCanvas(target);
  canvas.setAttribute("aria-hidden", "true");

  let options = normalizeOptions(config.schema, rawOptions);
  let respectReducedMotion = rawOptions?.respectReducedMotion !== false;
  let playing = true;
  let visible = true;
  let tabVisible = document.visibilityState !== "hidden";
  let destroyed = false;
  let startTime: number | null = null;
  let lastTime: number | null = null;
  let pixelRatio = 1;
  const pointer: PointerState = { x: 0.5, y: 0.5, dx: 0, dy: 0, inside: false };

  const showFallback = () => {
    canvas.style.background = config.cssFallback(options);
  };
  const fallbackInstance = (): EffectInstance => ({
    update(patch) {
      options = normalizeOptions(config.schema, { ...options, ...patch });
      showFallback();
    },
    play() {},
    pause() {},
    destroy() {
      if (owned) canvas.remove();
    },
  });

  const glOrNull = createGLContext(canvas);
  if (!glOrNull) {
    showFallback();
    return fallbackInstance();
  }
  // Re-bound with a non-nullable type: closures below capture `gl`, and TS
  // doesn't propagate the null-check narrowing from `glOrNull` into them.
  const gl: GLContext = glOrNull;

  let renderer = config.createRenderer(gl, options);
  if (!renderer) {
    // The GPU lacks something this effect needs (e.g. float render targets).
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    showFallback();
    return fallbackInstance();
  }

  liveContextCount++;
  if (liveContextCount > MAX_RECOMMENDED_CONTEXTS && !warnedTooManyContexts) {
    warnedTooManyContexts = true;
    console.warn(
      `[shadermix] ${liveContextCount} live WebGL contexts on this page — browsers cap this ` +
        `around 16. Pause or destroy effects that are off-screen.`,
    );
  }

  function resize(): void {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width * pixelRatio));
    const height = Math.max(1, Math.round(rect.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }
  resize();

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(canvas);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? true;
      syncSchedule();
    },
    { threshold: 0 },
  );
  intersectionObserver.observe(canvas);

  function onVisibilityChange(): void {
    tabVisible = document.visibilityState !== "hidden";
    syncSchedule();
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  // Listen on window, not the canvas: background canvases are pointer-events:none
  // and sit under page content, so they never receive pointer events themselves.
  function onPointerMove(event: PointerEvent): void {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(rect.width, 1);
    const y = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (inside && pointer.inside) {
      pointer.dx += x - pointer.x;
      pointer.dy += y - pointer.y;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.inside = inside;
  }
  function onPointerLeave(): void {
    pointer.inside = false;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  function onContextLost(event: Event): void {
    event.preventDefault();
    unscheduleFrame(frame);
    renderer = null;
    showFallback();
  }
  function onContextRestored(): void {
    renderer = config.createRenderer(gl, options);
    if (!renderer) return;
    canvas.style.background = "";
    lastTime = null;
    syncSchedule();
    requestAnimationFrame((t) => draw(t));
  }
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  function draw(time: number): void {
    if (!renderer || destroyed) return;
    if (startTime === null) startTime = time;
    const dt =
      lastTime === null
        ? 1 / 60
        : Math.min(Math.max((time - lastTime) / 1000, 0), MAX_FRAME_SECONDS);
    lastTime = time;

    renderer.render(
      {
        time: (time - startTime) / 1000,
        dt,
        width: canvas.width,
        height: canvas.height,
        pixelRatio,
        pointer: { ...pointer },
        animating: shouldAnimate(),
      },
      options,
    );
    pointer.dx = 0;
    pointer.dy = 0;
  }

  function frame(time: number): void {
    draw(time);
  }

  function shouldAnimate(): boolean {
    return (
      playing &&
      visible &&
      tabVisible &&
      !destroyed &&
      (!respectReducedMotion || !prefersReducedMotion())
    );
  }

  function syncSchedule(): void {
    if (destroyed || !renderer) return;
    if (shouldAnimate()) {
      scheduleFrame(frame);
    } else {
      unscheduleFrame(frame);
      // Next resume measures dt from its own first frame, not from before the pause.
      lastTime = null;
    }
  }

  // Paint one frame immediately so there's never a blank flash, then start the loop if applicable.
  requestAnimationFrame((t) => draw(t));
  syncSchedule();

  return {
    update(patch) {
      if (patch && Object.hasOwn(patch, "respectReducedMotion")) {
        respectReducedMotion = patch.respectReducedMotion !== false;
      }
      options = normalizeOptions(config.schema, { ...options, ...patch });
      syncSchedule();
    },
    play() {
      playing = true;
      syncSchedule();
    },
    pause() {
      playing = false;
      syncSchedule();
    },
    destroy() {
      destroyed = true;
      unscheduleFrame(frame);
      renderer?.dispose?.();
      renderer = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      liveContextCount--;
      if (owned) canvas.remove();
    },
  };
}

/** A single fullscreen fragment shader — the shape of most effects. */
export function createShaderEffect<S extends Schema>(
  target: HTMLCanvasElement | HTMLElement,
  rawOptions: Record<string, unknown> | undefined,
  config: ShaderEffectConfig<S>,
): EffectInstance {
  const uniformNames = ["uTime", "uResolution", "uMouse", ...(config.uniformNames ?? [])];

  return createEffectHost(target, rawOptions, {
    schema: config.schema,
    cssFallback: config.cssFallback,
    createRenderer(gl) {
      const shaderProgram = createShaderProgram(gl, config.fragmentSource, uniformNames);
      if (!shaderProgram) return null;
      return {
        render(frame, options) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, frame.width, frame.height);
          gl.useProgram(shaderProgram.program);
          shaderProgram.bindQuad();
          gl.uniform1f(shaderProgram.uniforms.uTime ?? null, frame.time);
          gl.uniform2f(shaderProgram.uniforms.uResolution ?? null, frame.width, frame.height);
          gl.uniform2f(shaderProgram.uniforms.uMouse ?? null, frame.pointer.x, frame.pointer.y);
          config.applyUniforms(gl, shaderProgram.uniforms, options, frame);
          drawFullscreenQuad(gl);
        },
        dispose() {
          gl.deleteProgram(shaderProgram.program);
        },
      };
    },
  });
}
