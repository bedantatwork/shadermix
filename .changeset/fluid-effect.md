---
"@shadermix/core": minor
"@shadermix/astro": minor
---

Add the `fluid` effect: a cursor-driven fluid simulation coloured by flow speed, with an idle drift. The runtime gains a generic effect host with multi-pass rendering and half-float render targets. Background effects now read the pointer from `window`, so `uMouse` updates even though the canvas is `pointer-events: none`.
