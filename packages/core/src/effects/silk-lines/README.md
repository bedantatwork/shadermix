# Silk Lines

Dozens of fine parallel lines that fold and ripple like silk, lit by a slow
band of light. Colours cycle gently across the field, and a soft light follows
the cursor.

```html
<div sm-effect="silk-lines" sm-line-count="72" sm-line-width="1.3"></div>
```

**How it works:** the shader builds a line field from `p.y` plus a two-wave warp.
Part of the warp depends on `p.y`, so line spacing tightens and loosens like
folds in fabric. The distance to the nearest line is converted to device pixels
using the field's analytic gradient. That keeps `lineWidth` a true CSS-pixel
width and the lines crisp on any screen. A drifting gaussian band of light sets
the brightness, and `glow` adds a soft bloom around each line. The background is
transparent.

**Cost:** one pass with no loops. It's cheap.

**Pointer:** it reads the cursor from `window`. Set `mouseInfluence` to 0 to turn
that off. With reduced motion, it renders one static frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
