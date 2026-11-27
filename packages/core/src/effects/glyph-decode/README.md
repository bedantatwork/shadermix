# Glyph Decode

Turns an image into colourful stipple covered in flickering ASCII. Glyphs pack
densely on the subject and fall into sparse columns across the background. The
cursor (or a looping scanline) decodes the picture back to clean, with cyan
"selected text" blocks and glitch slices along the way.

```html
<section sm-effect="glyph-decode" sm-reveal="hover">
  <img src="blossom.jpg" alt="White blossom against a blue sky"
       style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover">
  <div style="position:relative; z-index:1">Your content</div>
</section>
```

**How it works:** canvas 2D, not WebGL, because it needs an image's pixels. On load
and on resize it renders two layers from the image (a jittered colour-dot stipple
and a clean copy) and a glyph grid. A cell counts as "subject" when its colour is
far from the average border colour, or when it sits on an edge. Each frame draws
the stipple, reveals the clean image through a per-cell decode mask, then blits
glyphs from a pre-rendered atlas, plus highlight blocks and glitch strips.

**Cost:** layout is one pass over the pixels (on load and resize). Each frame is
3 full-canvas draws plus one atlas blit per visible glyph. Use one per page.

**Pointer:** the cursor decodes the area within `radius` and re-encodes slowly
behind (a trail). `reveal="scan"` loops a scanline instead. Reduced motion: no
flicker or glitches, and the reveal is instant.

**Image:** the `<img>` stays in the DOM at opacity 0, so alt text keeps working,
and it shows as-is if the effect can't run. Its pixels must be readable: same
origin, or served with CORS headers (`Access-Control-Allow-Origin`).

Original implementation, MIT. Not derived from ShaderToy or React Bits.
