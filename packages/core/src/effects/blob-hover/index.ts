// blob-hover — soft, mottled, grainy colour puffs that bloom along the cursor's path and fade away
// Author: Bedant Saikia for Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
//
// Canvas 2D, no WebGL: pre-rendered puff sprites drawn along the pointer path, with a
// paper-grain cutout, blended into the surface (multiply for light, screen for dark).
// Timing, sizes, spread and grain are the tuned originals; only preset, colours, blend,
// intensity and speed are options. Mouse only — touch-only devices get a no-op.
import { normalizeOptions, type OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

type Options = OptionsFromSchema<typeof schema>;
type RGB = [number, number, number];

const RES = 0.5; // render at half resolution: softer and cheaper
const GRAIN = 0.35;
const SPRITE_SIZE = 128;

interface PresetMix {
  weight: number;
  spread: number;
}
interface Preset {
  mix: PresetMix[];
  rate: number;
  size: [number, number];
  spread: number;
  life: [number, number];
  alpha: number;
  max: number;
}

// Tuned values — keep as is.
const PRESETS: Record<string, Preset> = {
  card: {
    mix: [{ weight: 1, spread: 1 }],
    rate: 0.35,
    size: [60, 150],
    spread: 55,
    life: [1400, 2600],
    alpha: 0.1,
    max: 160,
  },
  section: {
    mix: [
      { weight: 0.7, spread: 1 },
      { weight: 0.3, spread: 0.55 },
    ],
    rate: 0.45,
    size: [70, 190],
    spread: 95,
    life: [1600, 3000],
    alpha: 0.1,
    max: 240,
  },
};

// Scoped stylesheet, injected once per document (the Webflow bundle can't ship a CSS file).
const STYLE_ID = "sm-blob-hover-style";
const CSS = `.sm-blob-hover{position:relative;overflow:hidden;isolation:isolate}
.sm-blob-hover>*:not(.sm-blob-layer){position:relative;z-index:1}
.sm-blob-hover:focus:not(:focus-visible){outline:none}
.sm-blob-layer{position:absolute;inset:0;z-index:0;pointer-events:none;mix-blend-mode:multiply}
.sm-blob-layer canvas{display:block;width:100%;height:100%}`;

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

/* ---------- noise ---------- */
function hash(x: number, y: number, s: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
const smooth = (t: number): number => t * t * (3 - 2 * t);
function vnoise(x: number, y: number, s: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const a = hash(ix, iy, s);
  const b = hash(ix + 1, iy, s);
  const c = hash(ix, iy + 1, s);
  const d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const fbm = (x: number, y: number, s: number): number =>
  vnoise(x, y, s) * 0.5 + vnoise(x * 2, y * 2, s + 7) * 0.3 + vnoise(x * 4, y * 4, s + 13) * 0.2;

/* ---------- mottled puff sprites (shared across instances) ---------- */
const spriteCache = new Map<string, HTMLCanvasElement[]>();
function makeSprite(rgb: RGB, seed: number): HTMLCanvasElement {
  const S = SPRITE_SIZE;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const nx = (x / S) * 2 - 1;
      const ny = (y / S) * 2 - 1;
      const r = Math.sqrt(nx * nx + ny * ny);
      const n = fbm(x / 22, y / 22, seed);
      let edge = 1 - r + (n - 0.5) * 0.7;
      edge = Math.max(0, Math.min(1, edge * 1.4));
      const mask = smooth(Math.max(0, Math.min(1, (1 - r) / 0.4)));
      const a = Math.min(1, Math.pow(edge, 1.6) * (0.55 + 0.7 * n)) * mask;
      const i = (y * S + x) * 4;
      d[i] = rgb[0];
      d[i + 1] = rgb[1];
      d[i + 2] = rgb[2];
      d[i + 3] = a * 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function getSprites(rgb: RGB): HTMLCanvasElement[] {
  const key = rgb.join(",");
  let sprites = spriteCache.get(key);
  if (!sprites) {
    sprites = [1, 2, 3, 4, 5, 6].map((seed) => makeSprite(rgb, seed * 97));
    spriteCache.set(key, sprites);
  }
  return sprites;
}

/* ---------- paper grain (shared) ---------- */
let grainCanvas: HTMLCanvasElement | null = null;
function getGrain(): HTMLCanvasElement {
  if (grainCanvas) return grainCanvas;
  const S = SPRITE_SIZE;
  grainCanvas = document.createElement("canvas");
  grainCanvas.width = grainCanvas.height = S;
  const g = grainCanvas.getContext("2d");
  if (!g) return grainCanvas;
  const img = g.createImageData(S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random();
    img.data[i + 3] = v * v * 255;
  }
  g.putImageData(img, 0, 0);
  return grainCanvas;
}

function hexRgb(hex: string): RGB {
  let h = String(hex).trim().replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 0, 0];
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  born: number;
  life: number;
  sprite: HTMLCanvasElement;
  rot: number;
}

const noop: EffectInstance = { update() {}, play() {}, pause() {}, destroy() {} };

export function createBlobHover(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  if (!window.matchMedia("(hover: hover)").matches) return noop; // touch-only: no hover trail
  const el: HTMLElement = target;
  if (el.querySelector(":scope > .sm-blob-layer")) return noop;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return noop;

  injectStyles();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let o: Options = normalizeOptions(schema, options);
  let p: Preset = PRESETS.card!;
  let palettes: (PresetMix & { sprites: HTMLCanvasElement[] })[] = [];
  let totalWeight = 1;

  el.classList.add("sm-blob-hover");
  const layer = document.createElement("div");
  layer.className = "sm-blob-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.appendChild(canvas);
  el.prepend(layer);

  function configure(): void {
    p = PRESETS[o.preset] ?? PRESETS.card!;
    const defaults = schema.colors.default;
    palettes = p.mix.map((m, i) => ({
      ...m,
      sprites: getSprites(
        hexRgb(o.colors[i] ?? o.colors[0] ?? defaults[i] ?? defaults[0] ?? "#000000"),
      ),
    }));
    totalWeight = palettes.reduce((s, c) => s + c.weight, 0);
    layer.style.mixBlendMode = o.blend === "screen" ? "screen" : "multiply";
  }
  configure();

  let grainPattern: CanvasPattern | null = null;
  function resize(): void {
    const r = el.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * RES));
    canvas.height = Math.max(1, Math.round(r.height * RES));
    grainPattern = null;
  }
  resize();
  const ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  ro?.observe(el);

  const puffs: Puff[] = [];
  const pointer = { x: 0, y: 0 };
  const last = { x: 0, y: 0 };
  let hovering = false;
  let paused = false;
  let raf = 0;
  let spawnAcc = 0;
  let lastT = 0;

  const gauss = (): number => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  function pickColor(): PresetMix & { sprites: HTMLCanvasElement[] } {
    let r = Math.random() * totalWeight;
    for (const c of palettes) {
      if ((r -= c.weight) <= 0) return c;
    }
    return palettes[0]!;
  }

  function spawn(x: number, y: number, now: number): void {
    const c = pickColor();
    const spread = p.spread * c.spread;
    const size = p.size[0] + Math.random() * (p.size[1] - p.size[0]);
    const sp = o.speed;
    puffs.push({
      x: x + gauss() * spread,
      y: y + gauss() * spread,
      vx: reduceMotion ? 0 : (Math.random() - 0.5) * 0.02 * sp,
      vy: reduceMotion ? 0 : ((Math.random() - 0.5) * 0.02 - 0.004) * sp,
      size,
      born: now,
      life: (p.life[0] + Math.random() * (p.life[1] - p.life[0])) / sp,
      sprite: c.sprites[(Math.random() * c.sprites.length) | 0]!,
      rot: Math.random() * Math.PI * 2,
    });
    if (puffs.length > p.max) puffs.shift();
  }

  function frame(now: number): void {
    const dt = lastT ? Math.min(50, now - lastT) : 16;
    lastT = now;

    if (hovering) {
      const dx = pointer.x - last.x;
      const dy = pointer.y - last.y;
      const dist = Math.hypot(dx, dy);
      spawnAcc += p.rate * (dt / 16) * (1 + Math.min(dist, 80) / 40);
      const n = Math.floor(spawnAcc);
      spawnAcc -= n;
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 1;
        spawn(last.x + dx * t, last.y + dy * t, now);
      }
      last.x = pointer.x;
      last.y = pointer.y;
    }

    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.globalCompositeOperation = "source-over";
    ctx!.globalAlpha = 1;
    ctx!.clearRect(0, 0, canvas.width, canvas.height);

    ctx!.setTransform(RES, 0, 0, RES, 0, 0);
    let alive = 0;
    for (let i = 0; i < puffs.length; i++) {
      const q = puffs[i]!;
      const age = (now - q.born) / q.life;
      if (age >= 1) continue;
      puffs[alive++] = q;
      let a = age < 0.25 ? age / 0.25 : 1 - (age - 0.25) / 0.75;
      a = smooth(Math.max(0, a));
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const s = q.size * (0.85 + 0.35 * age);
      ctx!.globalAlpha = Math.min(1, a * p.alpha * o.intensity);
      ctx!.save();
      ctx!.translate(q.x, q.y);
      ctx!.rotate(q.rot);
      ctx!.drawImage(q.sprite, -s / 2, -s / 2, s, s);
      ctx!.restore();
    }
    puffs.length = alive;

    if (GRAIN > 0 && alive) {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      grainPattern ??= ctx!.createPattern(getGrain(), "repeat");
      ctx!.globalCompositeOperation = "destination-out";
      ctx!.globalAlpha = GRAIN;
      if (grainPattern) ctx!.fillStyle = grainPattern;
      ctx!.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!paused && (hovering || puffs.length)) raf = requestAnimationFrame(frame);
    else {
      raf = 0;
      lastT = 0;
    }
  }

  function ensureLoop(): void {
    if (!raf && !paused) raf = requestAnimationFrame(frame);
  }

  function setPointer(e: PointerEvent): void {
    const r = el.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
  }
  function begin(e: PointerEvent): void {
    setPointer(e);
    last.x = pointer.x;
    last.y = pointer.y;
    hovering = true;
    ensureLoop();
  }
  const onEnter = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") begin(e);
  };
  const onMove = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    // Created while the cursor was already inside (no pointerenter): start on the first move.
    if (!hovering) begin(e);
    else setPointer(e);
  };
  const onLeave = (): void => {
    hovering = false;
  };
  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);

  return {
    update(next) {
      o = normalizeOptions(schema, { ...o, ...next });
      if (next && ("preset" in next || "colors" in next || "blend" in next)) configure();
    },
    play() {
      paused = false;
      if (hovering || puffs.length) ensureLoop();
    },
    pause() {
      paused = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastT = 0;
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro?.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      layer.remove();
      el.classList.remove("sm-blob-hover");
    },
  };
}

registerEffect(slug, createBlobHover, schema);
