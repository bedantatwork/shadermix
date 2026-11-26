# Shadermix — Effect Handoff Guide

> **How to use this file:** paste it (and `effect-preview.html`) into a claude.ai
> chat when designing a new effect. When an effect is final, zip the files listed
> in §2 and hand the zip to Claude Code in the Shadermix repo, which wires it into
> the library, the Astro package, the Webflow bundle and the site.

---

## 1. What Shadermix is (context for the design chat)

- An open-source (MIT) library of animated **WebGL shader backgrounds** and
  **text effects** for Astro, Webflow and plain JS.
- **Zero dependencies.** No three.js, no ogl, no GSAP, no React. There's a tiny
  in-house WebGL runtime, and every effect is one fragment shader plus a
  small options schema.
- **Original code only.** Do **not** copy or port ShaderToy shaders (their
  default licence is CC BY-NC-SA, which is incompatible with MIT) or React Bits
  source. Using someone else's look as *visual inspiration* is fine. The code
  must be written from scratch. If anything is adapted from an MIT/Apache source,
  name it and its licence in the README.
- Brand palette ("fx spectrum"). Use these as the default colours:

  | Token | Hex | Use |
  |---|---|---|
  | blue | `#3d3dff` | primary |
  | violet | `#8b6cff` | primary |
  | cyan | `#5ef0ff` | primary |
  | magenta | `#ff5fc8` | accent only (≤ 10% of the frame) |
  | core | `#f2fbff` | near-white highlights |
  | deep | `#14143a` | dark tint |
  | bg | `#0b0b0b` | page background |

---

## 2. What to put in the zip

One folder per effect, named by its **slug** (lowercase, kebab-case, e.g.
`light-rays`):

```
light-rays/
├─ light-rays.frag.glsl    ← required: the fragment shader (§3)
├─ meta.json               ← required: name, slug, category, options (§4)
├─ README.md               ← required: 5–15 lines (§5)
├─ preview.html            ← recommended: the working preview from the chat (§6)
└─ notes.md                ← optional: presets you liked, things to know, screenshots
```

You **don't** need to write TypeScript, Astro components or build config.
Claude Code generates `index.ts`, `meta.ts`, the `<LightRays />` Astro component,
the registry entries, the changeset and the site wiring from these files.

Several effects in one zip = several folders side by side.

---

## 3. The fragment shader — rules

The runtime draws **one fullscreen quad** and runs your fragment shader on every
pixel. Write **GLSL ES 1.00** (WebGL1 style). It also runs on WebGL2 contexts.

**Header:** every shader starts with this:
```glsl
// light-rays — one-line description
// Author: Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
```

**Precision:** use `precision mediump float;`. If you truly need highp (very
fine lines, big coordinates), guard it:
```glsl
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
```

**Uniforms the runtime always provides** (declare the ones you use):

| Uniform | Type | Meaning |
|---|---|---|
| `uTime` | `float` | seconds since start (already paused off-screen) |
| `uResolution` | `vec2` | canvas size in **device pixels** |
| `uMouse` | `vec2` | cursor position, **0–1**, origin bottom-left (GL style); 0.5,0.5 when unknown |

**Effect uniforms:** one per option, named `u` + PascalCase of the option
name. Option `lineCount` → `uniform float uLineCount;`. Option types map like this:

| Option type | GLSL |
|---|---|
| `number` | `float` (counts are passed as floats too, rounded) |
| `boolean` | `float` (0.0 / 1.0) |
| `color` | `vec3` (linear 0–1 RGB) |
| `colors` (count N) | N × `vec3` named `uColorA`, `uColorB`, `uColorC`, … |
| `enum` | `float` index into the options list |

**Output — important:**
- The canvas has a **transparent background** and the page colour shows through.
  Output `gl_FragColor = vec4(color, alpha)` with **premultiplied alpha**:
  `color` must already be multiplied by `alpha`. For glowing effects on black,
  `alpha = max(color.r, max(color.g, color.b))` works well.
- Only output a solid background if the effect *is* a full-bleed fill
  (gradients, meshes). Then alpha = 1.

**Must-haves:**
- No textures or images. Everything is procedural (the runtime has no texture loader).
- Single pass. If an effect truly needs feedback or multiple passes (like a
  fluid sim), describe the passes in `notes.md` and Claude Code will port it to
  the multi-pass host. Expect a size and performance discussion first.
- Loops need constant bounds (`for (int i = 0; i < 5; i++)`), then use
  `if (float(i) >= uCount) break;` for a dynamic count.
- Use `uResolution.y` to normalise coordinates so the effect doesn't stretch on
  wide screens. If you specify sizes in CSS pixels (line widths), say so in
  `notes.md`. The runtime passes the device-pixel ratio as an extra uniform.
- Keep it cheap. It runs behind page content, often full-screen, on laptops
  and phones. Target 60 fps on an integrated GPU, and avoid > ~64 loop
  iterations per pixel.
- Size budget: about 2 KB gzipped per effect. Comments are fine, but remove
  dead code.

---

## 4. `meta.json` — the options schema

The schema is the **single source of truth**. It drives Webflow attributes
(`sm-line-count="72"`), Astro props (`lineCount={72}`), the site's props table and
the playground controls. Option names are **camelCase**.

```json
{
  "slug": "light-rays",
  "name": "Light Rays",
  "category": "backgrounds",
  "description": "Volumetric light rays fanning out from a point.",
  "schema": {
    "colors":    { "type": "colors", "count": 3, "default": ["#3d3dff", "#8b6cff", "#5ef0ff"], "description": "Ray colours" },
    "speed":     { "type": "number", "min": 0, "max": 3, "step": 0.05, "default": 0.4, "description": "Animation speed" },
    "rayCount":  { "type": "number", "min": 4, "max": 64, "step": 1, "default": 24, "description": "Number of rays" },
    "origin":    { "type": "enum", "options": ["top", "top-left", "center"], "default": "top", "description": "Where the rays start" },
    "flicker":   { "type": "boolean", "default": true, "description": "Subtle shimmer" },
    "mouseInfluence": { "type": "number", "min": 0, "max": 1, "step": 0.05, "default": 0.3, "description": "How much the cursor steers the rays (0 = off)" }
  },
  "fallback": "linear-gradient(180deg, #8b6cff 0%, transparent 70%)"
}
```

- **Field types:** `number` (min/max/step/default), `boolean`, `color` (one hex),
  `colors` (count + array of hex), `enum` (options + default).
- Every field needs a short `description`. It appears in the docs props table.
- `category` is one of `backgrounds`, `text`, `animations`.
- `fallback` is a CSS `background` value shown when WebGL isn't available.
  Build it from the same colours.
- Conventions used by existing effects (reuse these names when they fit):
  `colors`, `speed`, `scale`, `intensity`, `rotation` (degrees), `grain`,
  `mouseInfluence`, `softness`, `glow`.
- Defaults should look great with **no options set**, in the fx spectrum.

---

## 5. `README.md`

Short, like the existing ones:

```md
# Light Rays

One or two sentences on what it looks like.

​```html
<div sm-effect="light-rays" sm-colors="#3d3dff, #8b6cff, #5ef0ff"></div>
​```

**How it works:** 2–4 sentences on the technique.

**Cost:** passes / loop iterations, and whether to limit it to one per page.

**Pointer:** what the cursor does (or "none"). Reduced motion renders one static frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
```

---

## 6. Iterating in claude.ai — the preview harness

`effect-preview.html` is a single file that copies the real runtime's contract:
the same uniforms, premultiplied transparent output and dark page background. It
auto-builds sliders and colour pickers from the schema. Ask Claude in the web chat
to fill in its two marked blocks (`SCHEMA` and the fragment shader) and render it
as an artifact. **If it looks right in the harness, it will look the same
in Shadermix.** Hand the final `preview.html` over in the zip as well.

---

## 7. Text effects (DOM, not WebGL)

Text effects (scramble, blur-in, counters, …) don't use shaders. For these, send:

```
scramble-text/
├─ scramble-text.js     ← plain JS/TS, no deps: export function create(el, options) → { update(o), destroy() }
├─ scramble-text.css    ← optional, scoped under [sm-text="scramble-text"]
├─ meta.json            ← same format as §4, category "text"
├─ README.md
└─ preview.html
```

Rules: no dependencies, respect `prefers-reduced-motion` (show the final state
right away), keep the text readable and selectable for screen readers (put
animated spans under `aria-hidden` and keep the real text in place), and put
everything back to the original on `destroy()`.

---

## 8. Checklist before zipping

- [ ] Folder named by the slug. Shader file is `<slug>.frag.glsl` with the header comment.
- [ ] Only `uTime` / `uResolution` / `uMouse` + `u<OptionName>` uniforms.
- [ ] Transparent, premultiplied output (unless it's a full-bleed fill).
- [ ] `meta.json` defaults use the fx spectrum and look good untouched.
- [ ] Runs smoothly in the harness at full-screen on a laptop.
- [ ] Original code, with no ShaderToy or React Bits source.
