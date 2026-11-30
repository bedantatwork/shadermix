# Blob Hover

Soft, mottled colour puffs bloom along the cursor's path and fade like watercolour on paper. Paper grain is knocked out of them, and they're multiplied into the surface, so they tint light cards and sections. On dark surfaces, set `blend="screen"` and they glow instead.

```html
<div sm-effect="blob-hover" sm-preset="card" sm-colors="#d6e860, #96c6e8">…card content…</div>

<!-- dark section -->
<section sm-effect="blob-hover" sm-preset="section" sm-blend="screen" sm-colors="#3d3dff, #5ef0ff">
  …
</section>
```

**How it works:** Plain canvas 2D at half resolution, no dependencies. Six mottled puff sprites per colour are pre-rendered from value-noise fbm and cached. While hovering, puffs spawn along the pointer path (more when it moves faster), drift, grow and fade over about 1.4–3 s. A shared grain pattern is cut out of them each frame. The loop stops by itself once the last puff has faded.

**Presets:** `card` gives a tight single-colour trail. `section` gives a wider trail mixing both colours 70/30, where the second colour sits closer to the cursor.

**Cost:** Up to 160 (card) / 240 (section) sprite draws per frame, and only while hovering or fading. Idle cost is zero.

**Pointer:** Mouse only. Touch-only devices skip it entirely. Reduced motion: puffs still appear but don't drift.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
