# Arrow Field

A grid of small arrows that turn toward the cursor. Arrows close to the cursor turn first, so each move ripples outward through the field. Nearby arrows also grow and shift from the far colour to the near colour. With no cursor, an invisible point drifts through the field, so it keeps moving on its own.

```html
<section sm-effect="arrow-field" sm-mode="toward" sm-colors="#5ef0ff, #8b6cff">
  …hero content…
</section>
```

**How it works:** Plain canvas 2D, no dependencies. Each arrow eases its angle toward the target along the shortest arc, with a rate that rises with proximity, which makes the ripple. Length, colour and alpha come from a smooth falloff within `radius`. Arrows are batched into 10 colour buckets, so a frame is 10 `stroke()` calls whatever the grid size.

**Modes:** `toward` (point at the cursor), `away` (point away from it), `orbit` (circle around it).

**Cost:** About 700 arrows on a 1280×720 hero at the default spacing, 10 strokes per frame. The loop stops entirely while off-screen.

**Pointer:** Reacts to the cursor anywhere within `radius` of the element (listens on `window`), and drifts on its own otherwise (`idle`). Reduced motion: no idle drift, and arrows snap straight to the cursor without easing.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
