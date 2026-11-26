# Polar Veil

Layered aurora curtains: fluted rays of light rising from one edge of the section, shifting from the base colour through bands to glowing tips. Stars twinkle and ice glints drift above them.

```html
<div
  sm-effect="polar-veil"
  sm-direction="bottom"
  sm-colors="#5ef0ff, #3d3dff, #8b6cff, #ff5fc8, #f2fbff"
></div>
```

**How it works:** Five curtain layers are drawn back to front in a 2D "curtain space" that rotates with `direction`. Each layer gets fluted vertical rays (two sine stripes distorted by simplex noise), a scrolling noise texture, and a height that waves along the edge. Colour is graded by altitude, with the brightest folds pushed toward the hot-core colour. Cell-hashed stars and cross-flared ice glints sit on top, followed by light film grain and a levels curve.

**Cost:** Single pass, 5 layers × 3 simplex-noise calls (15 per pixel) + 2 hash grids. Heavier than most backgrounds, so use one per page.

**Pointer:** none. Reduced motion renders one static frame.

**Credit & licence:** Adapted from "Aurora Borealis" by Alexander Nemankov, MIT (curtain striation, noise and colour-grading formulas). Copyright (c) 2026 Alexander Nemankov; full licence texts in the repo's `CREDITS.md` and the package's `THIRD_PARTY_NOTICES.md`. Simplex noise by Ian McEwan / Ashima Arts and Stefan Gustavson (MIT). Hash by Dave Hoskins (MIT). Not derived from ShaderToy or React Bits.
