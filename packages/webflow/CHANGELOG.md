# @shadermix/webflow

## 0.1.0

### Minor Changes

- dd0787b: Add `getInstance(el)` to `@shadermix/core/auto` (and `window.Shadermix.getInstance`): returns the running effect for an element started from `sm-*` attributes, so you can call `update()`, `pause()` or `play()` on it.
- fc9d681: Add the `neuro-noise` effect: glowing neural-network veins that pulse slowly and bend toward the cursor, adapted from Ksenia Kondrashova's MIT-licensed "Neuro Noise" pen (credited in THIRD_PARTY_NOTICES.md). Effect `applyUniforms` hooks now also receive the current frame info.
- fc9d681: Add the `polar-veil` effect: layered aurora curtains of fluted light rays rising from any edge (`direction`), with twinkling stars and drifting ice glints. Adapted from Alexander Nemankov's MIT-licensed "Aurora Borealis" pen; includes MIT simplex noise (Ashima Arts / Stefan Gustavson) and hash (David Hoskins), credited in THIRD_PARTY_NOTICES.md.

### Patch Changes

- Updated dependencies [dd0787b]
- Updated dependencies [b962887]
- Updated dependencies [8565c00]
- Updated dependencies [6e93512]
- Updated dependencies [76c81af]
- Updated dependencies [4bb93b6]
- Updated dependencies [bd6eb20]
- Updated dependencies [fc9d681]
- Updated dependencies [fc9d681]
- Updated dependencies [fc9d681]
- Updated dependencies [fc9d681]
  - @shadermix/core@0.1.0
