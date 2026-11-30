// arrow-field — a grid of small arrows that turn toward the cursor in a ripple, growing and brightening nearby
// Author: Shadermix (designed with Bedant Saikia). License: MIT. Original work — not derived from ShaderToy or React Bits.
//
// Canvas 2D, no WebGL. The canvas sits behind the element's children as an aria-hidden,
// transparent background layer. Arrows are batched into colour buckets, so a frame is
// BUCKETS stroke() calls whatever the grid size. The loop stops while off-screen.
import { normalizeOptions, type OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

type Options = OptionsFromSchema<typeof schema>;
type RGB = [number, number, number];
interface Point {
  x: number;
  y: number;
}

/** Options that change the grid, so changing them rebuilds it. */
const RELAYOUT: readonly (keyof Options)[] = ["spacing"];
const BUCKETS = 10; // colour/alpha steps, so strokes can be batched

// Scoped stylesheet, injected once per document (the Webflow bundle can't ship a CSS file).
const STYLE_ID = "sm-arrow-field-style";
const CSS = `.sm-arrow-field{position:relative;isolation:isolate}
.sm-arrow-field>*:not(.sm-arrow-layer){position:relative;z-index:1}
.sm-arrow-layer{position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block;pointer-events:none}`;

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

function hexRgb(hex: string): RGB {
  let h = String(hex).trim().replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 0, 0];
}
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); // shortest signed angle

const noop: EffectInstance = { update() {}, play() {}, pause() {}, destroy() {} };

export function createArrowField(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  const el: HTMLElement = target;
  if (el.querySelector(":scope > .sm-arrow-layer")) return noop;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return noop;
  const ctx: CanvasRenderingContext2D = context;

  injectStyles();
  let o: Options = normalizeOptions(schema, options);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  el.classList.add("sm-arrow-field");
  canvas.className = "sm-arrow-layer";
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);

  let W = 0;
  let H = 0;
  let dpr = 1;
  let gap = 0;
  let ang = new Float32Array(0);
  let px = new Float32Array(0);
  let py = new Float32Array(0);
  let pointer: Point | null = null; // device px, relative to el
  let raf = 0;
  let last = 0;
  let clock = 0;
  let visible = true;
  let playing = true;
  let alive = true;
  let palette: string[] = [];

  function buildPalette(): void {
    const defaults = schema.colors.default;
    const near = hexRgb(o.colors[0] ?? defaults[0] ?? "#ffffff");
    const far = hexRgb(o.colors[1] ?? o.colors[0] ?? defaults[1] ?? "#ffffff");
    palette = [];
    for (let i = 0; i < BUCKETS; i++) {
      const t = i / (BUCKETS - 1); // 0 = far, 1 = near
      const r = Math.round(far[0] + (near[0] - far[0]) * t);
      const g = Math.round(far[1] + (near[1] - far[1]) * t);
      const b = Math.round(far[2] + (near[2] - far[2]) * t);
      palette.push(`rgba(${r},${g},${b},${(0.28 + 0.72 * t).toFixed(3)})`);
    }
  }

  function layout(): void {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = el.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr));
    H = Math.max(1, Math.round(r.height * dpr));
    canvas.width = W;
    canvas.height = H;
    gap = Math.max(8, o.spacing) * dpr;
    const cols = Math.max(1, Math.floor(W / gap));
    const rows = Math.max(1, Math.floor(H / gap));
    const ox = (W - (cols - 1) * gap) / 2;
    const oy = (H - (rows - 1) * gap) / 2;
    const n = cols * rows;
    const old = ang;
    ang = new Float32Array(n);
    px = new Float32Array(n);
    py = new Float32Array(n);
    for (let j = 0, k = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++, k++) {
        px[k] = ox + i * gap;
        py[k] = oy + j * gap;
        ang[k] = old.length ? old[k % old.length]! : -Math.PI / 4;
      }
    }
  }

  function targetPoint(t: number): Point | null {
    if (pointer) return pointer;
    if (!o.idle || reduced) return null;
    // idle: a point that wanders slowly through the field
    return {
      x: W * (0.5 + 0.38 * Math.sin(t * 0.31) * Math.cos(t * 0.17)),
      y: H * (0.5 + 0.34 * Math.sin(t * 0.23 + 1.3)),
    };
  }

  function draw(dt: number): void {
    clock += dt * o.speed;
    const tp = targetPoint(clock);
    const R = Math.max(1, o.radius * dpr);
    const offset = o.mode === "away" ? Math.PI : o.mode === "orbit" ? Math.PI / 2 : 0;
    const baseLen = gap * Math.min(0.95, Math.max(0.1, o.size));
    const k = 10 * o.speed;

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(0.5, o.thickness) * dpr;

    // bucket arrows by proximity so each colour is one stroke() call
    const paths = Array.from({ length: BUCKETS }, () => new Path2D());
    for (let i = 0; i < ang.length; i++) {
      const x = px[i]!;
      const y = py[i]!;
      let a = ang[i]!;
      let prox = 0;
      if (tp) {
        const dx = tp.x - x;
        const dy = tp.y - y;
        const d = Math.sqrt(dx * dx + dy * dy);
        prox = Math.max(0, 1 - d / R);
        prox = prox * prox * (3 - 2 * prox);
        const want = Math.atan2(dy, dx) + offset;
        // nearer arrows turn faster → the turn ripples outward
        a = reduced ? want : a + wrap(want - a) * (1 - Math.exp(-dt * k * (0.35 + 1.4 * prox)));
        ang[i] = a;
      }
      const len = baseLen * (0.7 + 0.55 * prox);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const hx = c * len * 0.5;
      const hy = s * len * 0.5;
      const tx = x + hx; // tip
      const ty = y + hy;
      const head = len * 0.32;
      const p = paths[Math.min(BUCKETS - 1, Math.round(prox * (BUCKETS - 1)))]!;
      p.moveTo(x - hx, y - hy);
      p.lineTo(tx, ty);
      p.moveTo(tx - c * head - s * head * 0.7, ty - s * head + c * head * 0.7);
      p.lineTo(tx, ty);
      p.lineTo(tx - c * head + s * head * 0.7, ty - s * head - c * head * 0.7);
    }
    for (let b = 0; b < BUCKETS; b++) {
      ctx.strokeStyle = palette[b]!;
      ctx.stroke(paths[b]!);
    }
  }

  function frame(now: number): void {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    draw(dt);
    schedule();
  }

  // Runs only while on-screen and playing; a single frame is drawn on demand otherwise.
  function schedule(): void {
    if (raf || !alive || !visible || !playing) return;
    raf = requestAnimationFrame(frame);
  }
  function stop(): void {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  // Pointer anywhere on the page steers the field while it's within `radius` of the element.
  const onMove = (e: PointerEvent): void => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const m = o.radius;
    pointer =
      x > -m && y > -m && x < r.width + m && y < r.height + m ? { x: x * dpr, y: y * dpr } : null;
  };
  const onOut = (e: PointerEvent): void => {
    if (!e.relatedTarget) pointer = null;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut);

  let pending = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (!alive) return;
      layout();
      if (!raf) draw(0);
    });
  });
  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? true;
    if (visible) schedule();
    else stop();
  });
  ro.observe(el);
  io.observe(el);

  buildPalette();
  layout();
  draw(0);
  schedule();

  return {
    update(next) {
      const relayout = RELAYOUT.some((key) => next && key in next && next[key] !== o[key]);
      o = normalizeOptions(schema, { ...o, ...next });
      if (next && "colors" in next) buildPalette();
      if (relayout) layout();
      if (!raf) draw(0);
    },
    play() {
      playing = true;
      schedule();
    },
    pause() {
      playing = false;
      stop();
    },
    destroy() {
      alive = false;
      stop();
      cancelAnimationFrame(pending);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      canvas.remove();
      el.classList.remove("sm-arrow-field");
    },
  };
}

registerEffect(slug, createArrowField, schema);
