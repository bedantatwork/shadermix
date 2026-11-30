// Site-side effect presets in the style guide's effects spectrum
// (fx-blue → fx-violet → fx-cyan, fx-magenta as a ≤10% hot spot). These are
// how effects are *shown* on shadermix.com; they don't change the library's
// own defaults in @shadermix/core.
export const FX = {
  deep: "#14143a",
  blue: "#3d3dff",
  violet: "#8b6cff",
  cyan: "#5ef0ff",
  magenta: "#ff5fc8",
  core: "#f2fbff",
  bg: "#0b0b0b",
} as const;

/** Demo image for image-based effects (Pexels photo 11920077, free Pexels licence). */
export const GLYPH_DECODE_IMAGE = "/images/glyph-decode-blossom.jpg";

export const brandPresets: Record<string, Record<string, unknown>> = {
  aurora: { colors: [FX.blue, FX.violet, FX.cyan], speed: 0.5 },
  "mesh-gradient": { colors: [FX.deep, FX.blue, FX.violet, FX.cyan], speed: 0.35 },
  "grain-gradient": { colors: [FX.bg, FX.blue, FX.violet], speed: 0.3 },
  fluid: { colors: [FX.blue, FX.violet, FX.cyan] },
  ribbons: { colors: [FX.blue, FX.violet, FX.cyan], speed: 0.4 },
  "silk-lines": { colors: [FX.cyan, FX.violet, FX.blue], speed: 0.3 },
  "neuro-noise": { color: "#532bed" },
  // Dark site: screen blend so the puffs glow instead of multiplying into black.
  "blob-hover": { preset: "section", blend: "screen", colors: [FX.blue, FX.cyan], intensity: 2 },
  "polar-veil": { colors: [FX.cyan, FX.blue, FX.violet, FX.magenta, FX.core] },
};
