# @shadermix/core

Framework-agnostic WebGL and canvas background effects. Zero dependencies.

Effects: `blob-hover`, `fluid`, `glyph-decode`, `grain-flow`, `halftone-horizon`, `neuro-noise`, `polar-veil`, `ribbons`, `silk-lines`.

```sh
npm i @shadermix/core
```

```js
import { createRibbons } from "@shadermix/core/ribbons";

const effect = createRibbons(document.querySelector("#hero"), { speed: 1 });
// effect.update({...}), effect.pause(), effect.play(), effect.destroy()
```

Each effect has its own entry point (`@shadermix/core/<effect>`), so you only ship
what you import. Options, live previews and copy-paste code for every effect:
[shadermix.com/components](https://shadermix.com/components/).

## Attribute auto-init

```js
import "@shadermix/core/effects"; // registers every effect
import "@shadermix/core/auto"; // starts every element with sm-effect
```

```html
<div sm-effect="ribbons"></div>
```

## License

MIT. Third-party notices are in `THIRD_PARTY_NOTICES.md`.
