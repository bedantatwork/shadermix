# Grain Flow

A slow, silky gradient that folds four colours into each other like ink in water, under a fine film grain. The cursor stirs a soft swirl into it.

```html
<div sm-effect="grain-flow" sm-colors="#14143a, #3d3dff, #8b6cff, #5ef0ff"></div>
```

**How it works:** Two levels of domain warping: gradient-noise fbm feeds the coordinates of more fbm, which creates the folded, marbled flow. Four colours are blended by different warp fields: deep pools, two mids and a highlight. A local rotation around the cursor stirs the field, and per-pixel hash grain is re-rolled each frame.

**Cost:** Single pass. 7 fbm calls × 3 octaves (21 noise samples) per pixel. Fine full-screen on an integrated GPU.

**Pointer:** Swirls the gradient around the cursor (`mouseInfluence`). Reduced motion renders one static frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits. The grainy-gradient look is a common style; this code was written from scratch without reference to any other implementation. Hash by Dave Hoskins (MIT).
