# @shadermix/core

## 0.1.0

### Minor Changes

- dd0787b: Add `getInstance(el)` to `@shadermix/core/auto` (and `window.Shadermix.getInstance`): returns the running effect for an element started from `sm-*` attributes, so you can call `update()`, `pause()` or `play()` on it.
- b962887: Add the `blob-hover` effect: soft, mottled, grainy colour puffs that bloom along the cursor's path and fade like watercolour. Canvas 2D, mouse only, zero idle cost. `card` / `section` presets and a `blend` option (`multiply` for light surfaces, `screen` for dark).
- 6e93512: Add the `fluid` effect: a cursor-driven fluid simulation coloured by flow speed, with an idle drift. The runtime gains a generic effect host with multi-pass rendering and half-float render targets. Background effects now read the pointer from `window`, so `uMouse` updates even though the canvas is `pointer-events: none`.
- 76c81af: Add the `glyph-decode` effect: an image stippled into colour dots under flickering ASCII glyphs, decoded back to the clean picture by the cursor or a looping scanline. Canvas 2D; the host contains an `<img>`.
- 4bb93b6: Add the `grain-flow` effect: a slow, silky four-colour gradient folded by two levels of domain warping, under re-rolled film grain, with a soft eased swirl around the cursor.
- bd6eb20: Add the `halftone-horizon` effect: a glowing planet horizon printed as a living colour halftone, with a hot rim, drifting clouds, faint stars, CSS-pixel dot size and a gently eased cursor tilt.
- fc9d681: Add the `neuro-noise` effect: glowing neural-network veins that pulse slowly and bend toward the cursor, adapted from Ksenia Kondrashova's MIT-licensed "Neuro Noise" pen (credited in THIRD_PARTY_NOTICES.md). Effect `applyUniforms` hooks now also receive the current frame info.
- fc9d681: Add the `polar-veil` effect: layered aurora curtains of fluted light rays rising from any edge (`direction`), with twinkling stars and drifting ice glints. Adapted from Alexander Nemankov's MIT-licensed "Aurora Borealis" pen; includes MIT simplex noise (Ashima Arts / Stefan Gustavson) and hash (David Hoskins), credited in THIRD_PARTY_NOTICES.md.
- fc9d681: Add the `ribbons` effect: soft glowing ribbons of light that bend and sweep across the canvas, with a twisting rim highlight, film grain and an optional pull towards the cursor.
- fc9d681: Add the `silk-lines` effect: dense, fine lines that fold like silk under a drifting band of light, with crisp CSS-pixel line widths, glow, colour cycling and a cursor light.

### Patch Changes

- 8565c00: Add a `default` condition to every `exports` entry so non-ESM-aware resolvers (e.g. the Sanity CLI's schema loader) can resolve `@shadermix/core` subpaths.
