// glyph-decode — an image stippled into colour dots under flickering ASCII; the cursor decodes it back
// Author: Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
//
// Canvas 2D, not WebGL: it needs the pixels of an image, and the shader runtime has no
// texture loader. The host element must contain an <img>. For a background, cover the
// host with it (position:absolute; inset:0; width/height:100%; object-fit:cover). The
// <img> stays in the DOM at opacity 0 (alt text keeps working) under an aria-hidden
// canvas. Its pixels must be readable: same origin, or served with CORS headers.
import { normalizeOptions, type OptionsFromSchema } from "../../runtime/schema.js";
import { registerEffect, type EffectInstance } from "../registry.js";
import { schema, slug } from "./meta.js";

export { category, name, schema, slug } from "./meta.js";

type Options = OptionsFromSchema<typeof schema>;

const CHARS = "XI8#M/SH04_";
/** Options that change the pre-rendered layers, so changing them triggers a relayout. */
const RELAYOUT: readonly (keyof Options)[] = ["fontSize", "dotSize", "density", "glyphColor"];
/** Seconds per scanline sweep in `reveal="scan"` (at speed 1). */
const SCAN_PERIOD = 5;

interface Highlight {
  r: number;
  c: number;
  len: number;
  life: number;
  max: number;
}

interface Glitch {
  x: number;
  y: number;
  w: number;
  h: number;
  dx: number;
  mosaic: boolean;
  life: number;
  max: number;
}

const noop: EffectInstance = { update() {}, play() {}, pause() {}, destroy() {} };
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function parseObjectPosition(value: string): [number, number] {
  const keywords: Record<string, number> = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
  const parts = (value || "50% 50%")
    .split(/\s+/)
    .map((s) => keywords[s] ?? (s.endsWith("%") ? parseFloat(s) / 100 : 0.5));
  return [parts[0] ?? 0.5, parts[1] ?? 0.5];
}

function context2d(canvas: HTMLCanvasElement, readback = false): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d", readback ? { willReadFrequently: true } : undefined);
  if (!ctx) throw new Error("2D canvas unavailable");
  return ctx;
}

export function createGlyphDecode(
  target: HTMLCanvasElement | HTMLElement,
  options?: Record<string, unknown>,
): EffectInstance {
  const img = target instanceof HTMLImageElement ? target : target.querySelector("img");
  const host = target instanceof HTMLImageElement ? target.parentElement : target;
  if (!img || !host) {
    console.warn("[shadermix] glyph-decode: the element needs an <img> inside it");
    return noop;
  }
  const image: HTMLImageElement = img;
  const hostEl: HTMLElement = host;

  let o: Options = normalizeOptions(schema, options);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const previous = { position: hostEl.style.position, opacity: image.style.opacity };
  if (getComputedStyle(hostEl).position === "static") hostEl.style.position = "relative";

  const make = (): HTMLCanvasElement => document.createElement("canvas");
  const canvas = make();
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    zIndex: "0",
    width: "100%",
    height: "100%",
    display: "block",
    pointerEvents: "none",
  });
  const ctx = context2d(canvas);
  const clean = make();
  const stipple = make();
  const mosaic = make();
  const tmp = make();
  const mask = make();
  const atlasLight = make();
  const atlasDark = make();
  const tctx = context2d(tmp);

  let src: HTMLImageElement | null = null;
  let ready = false;
  let alive = true;
  let visible = true;
  let paused = false;
  let raf = 0;
  let pending = 0;
  let W = 0;
  let H = 0;
  let dpr = 1;
  let cw = 1;
  let ch = 1;
  let cols = 0;
  let rows = 0;
  let progress = new Float32Array(0); // 0 = encoded, 1 = decoded, per glyph cell
  let hasGlyph = new Uint8Array(0);
  let charIndex = new Uint8Array(0);
  let jitter = new Float32Array(0);
  let subject = new Float32Array(0);
  let maskData: ImageData | null = null;
  let hovering = false;
  let mx = -1e5;
  let my = -1e5;
  let last = performance.now();
  let clock = 0;
  let highlights: Highlight[] = [];
  let glitches: Glitch[] = [];

  function layout(source: HTMLImageElement): void {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(hostEl.clientWidth * dpr));
    H = Math.max(1, Math.round(hostEl.clientHeight * dpr));
    for (const c of [canvas, clean, stipple, mosaic, tmp]) {
      c.width = W;
      c.height = H;
    }

    // The image, fitted the way the <img> is (cover / contain + object-position).
    const cs = getComputedStyle(image);
    const [px, py] = parseObjectPosition(cs.objectPosition);
    const iw = source.naturalWidth;
    const ih = source.naturalHeight;
    const s = cs.objectFit === "contain" ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih);
    const cc = context2d(clean);
    cc.clearRect(0, 0, W, H);
    cc.drawImage(source, (W - iw * s) * px, (H - ih * s) * py, iw * s, ih * s);

    // Stipple: one jittered colour dot per cell over a darker gap tone.
    const ds = Math.max(1, Math.round(o.dotSize * dpr));
    const dotPx = Math.max(1, Math.round(ds * 0.85));
    const dc = Math.ceil(W / ds);
    const dr = Math.ceil(H / ds);
    const small = make();
    small.width = dc;
    small.height = dr;
    const sc = context2d(small, true);
    sc.drawImage(clean, 0, 0, dc, dr);
    const sd = sc.getImageData(0, 0, dc, dr).data; // throws if the image is cross-origin without CORS
    const dot = new Uint8ClampedArray(dc * dr * 3);
    const gap = new Uint8ClampedArray(dc * dr * 3);
    for (let i = 0, j = 0; i < dc * dr; i++, j += 4) {
      for (let k = 0; k < 3; k++) {
        const v = sd[j + k] ?? 0;
        dot[i * 3 + k] = v * 1.06 + 8 + (Math.random() - 0.5) * 62;
        gap[i * 3 + k] = v * 0.86;
      }
    }
    const out = new ImageData(W, H);
    const od = out.data;
    for (let y = 0; y < H; y++) {
      const cy = (y / ds) | 0;
      const inY = y % ds < dotPx;
      for (let x = 0; x < W; x++) {
        const i = (cy * dc + ((x / ds) | 0)) * 3;
        const p = (y * W + x) * 4;
        const a = inY && x % ds < dotPx ? dot : gap;
        od[p] = a[i] ?? 0;
        od[p + 1] = a[i + 1] ?? 0;
        od[p + 2] = a[i + 2] ?? 0;
        od[p + 3] = 255;
      }
    }
    context2d(stipple).putImageData(out, 0, 0);

    // Glyph grid.
    const fs = Math.max(6, o.fontSize * dpr);
    cw = Math.max(3, Math.round(fs * 0.62));
    ch = Math.max(4, Math.round(fs * 0.95));
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    const n = cols * rows;

    // Pixelated copy, used by the glitch strips.
    const mb = make();
    mb.width = cols;
    mb.height = rows;
    const mbc = context2d(mb, true);
    mbc.drawImage(clean, 0, 0, cols, rows);
    const mc = context2d(mosaic);
    mc.imageSmoothingEnabled = false;
    mc.clearRect(0, 0, W, H);
    mc.drawImage(mb, 0, 0, cols * cw, rows * ch);

    // Subject map: colour distance from the average border (background) colour, plus edges.
    const gd = mbc.getImageData(0, 0, cols, rows).data;
    const px8 = (i: number): number => gd[i] ?? 0;
    let br = 0;
    let bg = 0;
    let bb = 0;
    let m = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r && c && r < rows - 1 && c < cols - 1) continue;
        const i = (r * cols + c) * 4;
        br += px8(i);
        bg += px8(i + 1);
        bb += px8(i + 2);
        m++;
      }
    }
    br /= m;
    bg /= m;
    bb /= m;
    const lum = (i: number): number => px8(i) * 0.299 + px8(i + 1) * 0.587 + px8(i + 2) * 0.114;
    subject = new Float32Array(n);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c;
        const i = k * 4;
        const d = Math.hypot(px8(i) - br, px8(i + 1) - bg, px8(i + 2) - bb);
        const e =
          (c < cols - 1 ? Math.abs(lum(i) - lum(i + 4)) : 0) +
          (r < rows - 1 ? Math.abs(lum(i) - lum(i + cols * 4)) : 0);
        subject[k] = Math.max(smoothstep(70, 150, d), smoothstep(25, 70, e) * 0.8);
      }
    }

    // Which cells carry a glyph: dense on the subject, sparse column runs elsewhere.
    hasGlyph = new Uint8Array(n);
    charIndex = new Uint8Array(n);
    jitter = new Float32Array(n);
    progress = new Float32Array(n);
    maskData = new ImageData(cols, rows);
    const colOn = Array.from({ length: cols }, () => Math.random() < 0.28 * o.density + 0.05);
    const runLen = Array.from({ length: cols }, () => 2 + ((Math.random() * 5) | 0));
    const runs = new Map<number, boolean>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c;
        charIndex[k] = (Math.random() * CHARS.length) | 0;
        jitter[k] = Math.random();
        if (Math.random() < (subject[k] ?? 0) * (0.35 + 0.6 * o.density)) {
          hasGlyph[k] = 1;
          continue;
        }
        if (!colOn[c]) continue;
        const key = c * 4096 + ((r / (runLen[c] ?? 2)) | 0);
        let on = runs.get(key);
        if (on === undefined) {
          on = Math.random() < 0.45;
          runs.set(key, on);
        }
        hasGlyph[k] = on ? 1 : 0;
      }
    }
    mask.width = cols;
    mask.height = rows;

    // Glyph atlases: light glyphs, and dark glyphs for the highlight blocks.
    for (const [atlas, color] of [
      [atlasLight, o.glyphColor],
      [atlasDark, "#0b0b0b"],
    ] as const) {
      atlas.width = cw * CHARS.length;
      atlas.height = ch;
      const ac = context2d(atlas);
      ac.font = `500 ${fs}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ac.textAlign = "center";
      ac.textBaseline = "middle";
      ac.fillStyle = color;
      if (atlas === atlasLight) {
        // Keeps light glyphs legible on light photos.
        ac.shadowColor = "rgba(0,0,0,0.55)";
        ac.shadowBlur = Math.max(1, dpr * 1.5);
      }
      [...CHARS].forEach((g, i) => ac.fillText(g, i * cw + cw / 2, ch / 2 + 0.5));
    }
    highlights = [];
    glitches = [];
    ready = true;
  }

  function spawnHighlight(): void {
    let r = 0;
    let c = 0;
    if (hovering && o.reveal === "hover") {
      const a = Math.random() * Math.PI * 2;
      const d = o.radius * dpr * rand(1.05, 1.6);
      r = Math.floor((my + Math.sin(a) * d) / ch);
      c = Math.floor((mx + Math.cos(a) * d) / cw);
    } else {
      for (let tries = 0; tries < 12; tries++) {
        r = (Math.random() * rows) | 0;
        c = (Math.random() * cols) | 0;
        if ((subject[r * cols + c] ?? 0) > 0.5) break;
      }
    }
    const len = 3 + ((Math.random() * 7) | 0);
    c -= len >> 1;
    if (r < 0 || r >= rows) return;
    highlights.push({ r, c: Math.max(0, c), len, life: 0, max: rand(0.35, 1.1) });
  }

  function frame(now: number): void {
    raf = requestAnimationFrame(frame);
    if (!ready || !visible || paused || !maskData) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const sdt = dt * o.speed;
    clock += sdt;

    // Decode targets.
    const R = o.radius * dpr;
    const md8 = maskData.data;
    const up = reduced ? 1 : 1 - Math.exp(-dt * 14);
    const down = reduced ? 1 : 1 - Math.exp(-dt * 2.2);
    const phase = (clock / SCAN_PERIOD) % 2;
    let any = false;
    for (let r = 0, k = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, k++) {
        const j = jitter[k] ?? 0;
        let goal = 0;
        if (o.reveal === "hover") {
          if (hovering) {
            const dx = (c + 0.5) * cw - mx;
            const dy = (r + 0.5) * ch - my;
            goal = Math.sqrt(dx * dx + dy * dy) + j * R * 0.4 < R ? 1 : 0;
          }
        } else if (o.reveal === "scan") {
          const y = r / rows + j * 0.05;
          goal = phase < 1 ? (y < phase * 1.1 ? 1 : 0) : y > (phase - 1) * 1.1 ? 1 : 0;
        }
        const p = progress[k] ?? 0;
        const next = p + (goal - p) * (goal > p ? up : down);
        progress[k] = next;
        md8[k * 4 + 3] = (next * 255) | 0;
        if (next > 0.004) any = true;
      }
    }

    // Flicker.
    if (!reduced) {
      const flips = Math.ceil(cols * rows * sdt * 2.5);
      for (let i = 0; i < flips; i++) {
        charIndex[(Math.random() * charIndex.length) | 0] = (Math.random() * CHARS.length) | 0;
      }
    }

    // 1) stipple, 2) the clean image where decoded.
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(stipple, 0, 0);
    if (any) {
      context2d(mask).putImageData(maskData, 0, 0);
      tctx.globalCompositeOperation = "source-over";
      tctx.clearRect(0, 0, W, H);
      tctx.drawImage(clean, 0, 0);
      tctx.globalCompositeOperation = "destination-in";
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(mask, 0, 0, cols * cw, rows * ch);
      ctx.drawImage(tmp, 0, 0);
    }

    // 3) glyphs, fading out where decoded.
    for (let r = 0, k = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, k++) {
        if (!hasGlyph[k]) continue;
        const a = 1 - (progress[k] ?? 0);
        if (a < 0.04) continue;
        ctx.globalAlpha = a * 0.95;
        ctx.drawImage(atlasLight, (charIndex[k] ?? 0) * cw, 0, cw, ch, c * cw, r * ch, cw, ch);
      }
    }

    if (!reduced) {
      // 4) highlight blocks (a "selected text" look).
      const rate = (hovering ? 14 : 4) * (0.4 + o.glitch);
      if (Math.random() < rate * sdt && highlights.length < 28) spawnHighlight();
      highlights = highlights.filter((h) => (h.life += sdt) < h.max);
      ctx.fillStyle = o.accent;
      for (const h of highlights) {
        const fade = Math.min(1, h.life / 0.06, (h.max - h.life) / 0.12);
        for (let i = 0; i < h.len && h.c + i < cols; i++) {
          const k = h.r * cols + h.c + i;
          const a = (1 - (progress[k] ?? 0)) * fade;
          if (a < 0.05) continue;
          ctx.globalAlpha = a;
          ctx.fillRect((h.c + i) * cw, h.r * ch, cw, ch);
          ctx.drawImage(atlasDark, (charIndex[k] ?? 0) * cw, 0, cw, ch, (h.c + i) * cw, h.r * ch, cw, ch);
        }
      }

      // 5) glitch strips: shifted slices and pixelated bands.
      ctx.globalAlpha = 1;
      if (Math.random() < o.glitch * 2.2 * sdt) {
        const h = ch * (1 + ((Math.random() * 3) | 0));
        const y = Math.floor(Math.random() * rows) * ch;
        const w = W * rand(0.12, 0.4);
        const x = Math.random() * (W - w);
        const dx = (Math.random() < 0.5 ? -1 : 1) * cw * rand(1, 5);
        glitches.push({ x, y, w, h, dx, mosaic: Math.random() < 0.55, life: 0, max: rand(0.07, 0.3) });
      }
      glitches = glitches.filter((g) => (g.life += dt) < g.max);
      for (const g of glitches) {
        ctx.drawImage(g.mosaic ? mosaic : canvas, g.x, g.y, g.w, g.h, g.x + g.dx, g.y, g.w, g.h);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Pointer: listen on the host, so content layered above the canvas still drives it.
  const onMove = (e: PointerEvent): void => {
    const b = hostEl.getBoundingClientRect();
    mx = (e.clientX - b.left) * dpr;
    my = (e.clientY - b.top) * dpr;
    hovering = true;
  };
  const onLeave = (): void => {
    hovering = false;
  };
  hostEl.addEventListener("pointermove", onMove);
  hostEl.addEventListener("pointerenter", onMove);
  hostEl.addEventListener("pointerleave", onLeave);

  function safeLayout(): boolean {
    if (!src) return false;
    try {
      layout(src);
      return true;
    } catch (err) {
      console.warn("[shadermix] glyph-decode: cannot read image pixels (cross-origin image without CORS?)", err);
      destroy();
      return false;
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    if (!src) return;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (alive) safeLayout();
    });
  });
  const intersectionObserver = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
  });

  // Load a CORS-enabled copy so the pixels are readable.
  const loader = new Image();
  loader.crossOrigin = "anonymous";
  loader.onload = () => {
    if (!alive) return;
    src = loader;
    hostEl.insertBefore(canvas, hostEl.firstChild);
    if (!safeLayout()) return;
    image.style.opacity = "0";
    resizeObserver.observe(hostEl);
    intersectionObserver.observe(hostEl);
    raf = requestAnimationFrame(frame);
  };
  loader.onerror = () => console.warn("[shadermix] glyph-decode: image failed to load with CORS");
  loader.src = image.currentSrc || image.src;

  function update(next: Record<string, unknown>): void {
    const merged = normalizeOptions(schema, { ...o, ...next });
    const relayout = RELAYOUT.some((k) => merged[k] !== o[k]);
    o = merged;
    if (relayout && src) safeLayout();
  }

  function destroy(): void {
    if (!alive) return;
    alive = false;
    ready = false;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(pending);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    hostEl.removeEventListener("pointermove", onMove);
    hostEl.removeEventListener("pointerenter", onMove);
    hostEl.removeEventListener("pointerleave", onLeave);
    loader.onload = null;
    loader.onerror = null;
    canvas.remove();
    image.style.opacity = previous.opacity;
    hostEl.style.position = previous.position;
  }

  return {
    update,
    play() {
      paused = false;
    },
    pause() {
      paused = true;
    },
    destroy,
  };
}

registerEffect(slug, createGlyphDecode, schema);
