---
"@shadermix/core": minor
"@shadermix/webflow": minor
---

Add `getInstance(el)` to `@shadermix/core/auto` (and `window.Shadermix.getInstance`): returns the running effect for an element started from `sm-*` attributes, so you can call `update()`, `pause()` or `play()` on it.
