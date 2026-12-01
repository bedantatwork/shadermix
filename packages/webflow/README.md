# @shadermix/webflow

A single script that adds [Shadermix](https://shadermix.com) effects to Webflow, or
any HTML page, using attributes.

```html
<script
  src="https://cdn.jsdelivr.net/npm/@shadermix/webflow@0/dist/shadermix.min.js"
  defer
></script>
```

```html
<div sm-effect="ribbons"></div>
```

Effects: `blob-hover`, `fluid`, `glyph-decode`, `grain-flow`, `halftone-horizon`, `neuro-noise`, `polar-veil`, `ribbons`, `silk-lines`. Attributes for each are listed at
[shadermix.com/components](https://shadermix.com/components/).

`window.Shadermix` exposes `init()`, `destroy()` and `getInstance(el)`.

## License

MIT. Third-party notices are in `THIRD_PARTY_NOTICES.md`.
