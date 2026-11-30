# Credits

Shadermix's effects are original work. This file tracks any code adapted from
other MIT/Apache-licensed sources, per the rule in `SHADERMIX_PLAN.md` §2.

Format for future entries:

```
## <effect-slug>
- Adapted from: <project name>, <url>
- License: <license>
- What changed: <short note>
```

## neuro-noise

- Adapted from: "Neuro Noise" by Ksenia Kondrashova, https://codepen.io/ksenia-k/pen/vYwgrWv
  (the pen itself credits @zozuar's artwork: https://x.com/zozuar/status/1625182758745128981)
- License: MIT
- What changed: uniforms renamed for the Shadermix runtime (`u_time` → `uTime * uSpeed`,
  `u_pointer_position` → eased `uMouse`); the scroll-driven colour became a `color` option;
  highp precision where available. Shader math and constants are unchanged.

```
The MIT License (MIT)

Copyright (c) 2026 Ksenia Kondrashova (https://codepen.io/ksenia-k/pen/vYwgrWv)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## polar-veil

- Adapted from: "Aurora Borealis" by Alexander Nemankov,
  https://codepen.io/editor/alex_nemankov/pen/01a03d4d-c6c8-744b-82c3-05e4ca9d3c02
- Also includes: 2D simplex noise from webgl-noise (Ashima Arts / Stefan Gustavson, MIT),
  https://github.com/ashima/webgl-noise; "Hash without Sine" by David Hoskins (MIT).
- License: MIT (all three)
- What changed: the original three.js 3D scene was re-created as one 2D pass. The curtain
  striation, scrolling noise texture, intensity curve, altitude colour grading and final levels
  are kept; bloom, dust and stars are approximated; light pillars, meteors, chromatic aberration
  and the lake reflection are dropped. A `direction` option was added.

```
The MIT License (MIT)

Copyright (c) 2026 Alexander Nemankov (https://codepen.io/editor/alex_nemankov/pen/01a03d4d-c6c8-744b-82c3-05e4ca9d3c02)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

```
The MIT License (MIT)

Copyright (C) 2011 by Ashima Arts (Simplex noise)
Copyright (C) 2011-2016 by Stefan Gustavson (Classic noise and others)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

```
The MIT License (MIT)

Copyright (c) 2014 David Hoskins.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## halftone-horizon

- Original work. Look inspired by a "From Complexity To Clarity" poster (visual reference only).
- Includes: "Hash without Sine" by David Hoskins (MIT) — notice above under polar-veil.

## glyph-decode

- Original work. Look inspired by a collectible-card design (visual reference only).
- Demo image (site and playground only, not shipped in any package):
  `apps/site/public/images/glyph-decode-blossom.jpg`, Pexels photo 11920077
  (https://www.pexels.com/photo/11920077/), free Pexels licence, resized.

## grain-flow

- Original work. Look inspired by React Bits' "Grainient" demo (visual reference only — none of
  its code was viewed or used).
- Includes: "Hash without Sine" by David Hoskins (MIT) — notice above under polar-veil.

## blob-hover

- Original work by Bedant Saikia, first written for an earlier site of his and released here
  under MIT. No third-party code.

## arrow-field

- Original work, designed with Bedant Saikia (a fresh implementation of an idea from an earlier
  site of his). No third-party code.
