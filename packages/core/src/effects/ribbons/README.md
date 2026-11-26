# Ribbons

Soft, glowing ribbons of light that slowly bend and sweep across the canvas, with
a bright rim that flips sides as they twist and a touch of film grain. The
ribbons lean towards the cursor.

```html
<div sm-effect="ribbons" sm-colors="#3d3dff, #8b6cff, #5ef0ff" sm-count="2"></div>
```

**How it works:** for each ribbon (up to 5), the centre line is the sum of two
drifting sine waves. Distance is measured perpendicular to that line, so the
width stays even through bends. A soft body and an offset rim highlight are then
added together, and a tone curve stops overlaps from clipping. The background
stays transparent, so the host element's colour shows through.

**Cost:** one pass. It loops over `count` ribbons per pixel, which is cheap.

**Pointer:** it reads the cursor from `window`. Set `mouseInfluence` to 0 to turn
that off. With reduced motion, it renders one static frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
