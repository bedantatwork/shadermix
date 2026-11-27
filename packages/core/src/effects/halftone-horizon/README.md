# Halftone Horizon

A glowing planet horizon printed as a living colour halftone: a hot red rim, a white-hot band, cyan and deep-blue cloud layers, and faint stars. Every pixel is a print-style dot, and the clouds drift slowly, so the dots shimmer.

```html
<div sm-effect="halftone-horizon" sm-horizon="0.48" sm-dot-size="4"></div>
```

**How it works:** A smooth colour field is built first: a large circle with banded colour by depth, value-noise clouds, an exponential rim haze and hashed stars. It's sampled once per halftone cell. Each RGB channel is ordered-dithered (4×4 Bayer) to 3 levels with its own shifted threshold, so the inks separate into neighbouring coloured dots. Each cell draws one square dot over a smooth, darker gap tone, and highlights stay paper-white.

**Cost:** Single pass. 2 × 4-octave value-noise fbm per pixel, no large loops. Cheap enough for full-screen.

**Pointer:** The cursor gently tilts the planet (`mouseInfluence`). Reduced motion renders one static frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits. Hash by Dave Hoskins (MIT).
