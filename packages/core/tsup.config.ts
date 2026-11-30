import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    auto: "src/auto.ts",
    effects: "src/effects/index.ts",
    aurora: "src/effects/aurora/index.ts",
    "mesh-gradient": "src/effects/mesh-gradient/index.ts",
    "grain-gradient": "src/effects/grain-gradient/index.ts",
    fluid: "src/effects/fluid/index.ts",
    ribbons: "src/effects/ribbons/index.ts",
    "silk-lines": "src/effects/silk-lines/index.ts",
    "neuro-noise": "src/effects/neuro-noise/index.ts",
    "polar-veil": "src/effects/polar-veil/index.ts",
    "halftone-horizon": "src/effects/halftone-horizon/index.ts",
    "glyph-decode": "src/effects/glyph-decode/index.ts",
    "grain-flow": "src/effects/grain-flow/index.ts",
    "blob-hover": "src/effects/blob-hover/index.ts",
    "arrow-field": "src/effects/arrow-field/index.ts",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2022",
  minify: true,
  esbuildOptions(options) {
    options.loader = { ...options.loader, ".glsl": "text" };
  },
});
