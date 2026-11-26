# Neuro Noise

Glowing, branching veins like a living neural network. They pulse slowly, burn white where they overlap, and fade toward the edges.

```html
<div sm-effect="neuro-noise" sm-color="#532bed"></div>
```

**How it works:** 15 layers of rotated sine/cosine waves are stacked at growing scales. Each layer feeds an accumulated sine offset into the next, which folds the field into thin vein-like ridges. Power curves sharpen the ridges into glowing lines, and a radial falloff dims the edges.

**Cost:** Single pass, 15 loop iterations with 4 trig calls each. Fine full-screen on an integrated GPU, but keep it to one per page.

**Pointer:** The cursor bends the veins toward it (`mouseInfluence`). The pointer is eased like the original pen (0.2 per frame at 60 fps, framerate-independent). Reduced motion renders one static frame.

**Credit & licence:** Adapted from [Neuro Noise](https://codepen.io/ksenia-k/pen/vYwgrWv) by Ksenia Kondrashova, MIT. Copyright (c) 2026 Ksenia Kondrashova; full text in the repo's `CREDITS.md` and the package's `THIRD_PARTY_NOTICES.md`. Her pen credits [@zozuar's artwork](https://x.com/zozuar/status/1625182758745128981). Not derived from ShaderToy or React Bits.
