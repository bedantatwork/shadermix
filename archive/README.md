# Archived effects

Effects taken out of the library because they didn't meet the bar to ship
(Bedant, 30 Nov 2026). Kept here, outside `packages/`, so the code and its
history stay available but nothing builds, tests or publishes it.

| Effect           | Why                                                         |
| ---------------- | ----------------------------------------------------------- |
| `aurora`         | One of the first three (M1); not up to the current standard |
| `mesh-gradient`  | One of the first three (M1); not up to the current standard |
| `grain-gradient` | One of the first three (M1); not up to the current standard |
| `arrow-field`    | Canvas-2D cursor animation; not something to ship           |

`effects/<slug>/` is the core effect folder as it was, and `astro/` holds
its Astro wrappers. To bring one back, move it into
`packages/core/src/effects/` and `packages/astro/src/components/`, then
re-register it everywhere a live effect is listed:

- core `effects/index.ts`, `tsup.config.ts`, and the `package.json` exports
  and size-limit
- astro `index.ts`
- site `lib/components-content.ts`, `pages/components/[slug].astro` and
  `pages/components/index.astro`
- site `lib/archived.ts`: remove it from there
- the Webflow playground

None of them was ever published to npm.

Credits: `arrow-field` is original work designed with Bedant Saikia (a fresh
implementation of an idea from an earlier site of his). The other three are
original Shadermix work. No third-party code.
