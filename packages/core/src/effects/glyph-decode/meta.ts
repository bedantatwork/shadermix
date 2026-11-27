import type { Schema } from "../../runtime/schema.js";

export const slug = "glyph-decode";
export const name = "Glyph Decode";
export const category = "backgrounds";

export const schema = {
  reveal: {
    type: "enum",
    options: ["hover", "scan", "none"],
    default: "hover",
    description: "What decodes the image: the cursor, a looping scanline, or nothing",
  },
  radius: {
    type: "number",
    min: 40,
    max: 400,
    step: 5,
    default: 140,
    description: "Size of the decoded area around the cursor (CSS px)",
  },
  fontSize: {
    type: "number",
    min: 8,
    max: 24,
    step: 1,
    default: 12,
    description: "Glyph size (CSS px)",
  },
  dotSize: {
    type: "number",
    min: 2,
    max: 8,
    step: 1,
    default: 3,
    description: "Stipple dot cell size (CSS px)",
  },
  density: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.6,
    description: "How many glyphs cover the subject and background",
  },
  glitch: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.5,
    description: "Rate of highlight blocks and glitch slices",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Flicker and scan speed",
  },
  glyphColor: {
    type: "color",
    default: "#ffffff",
    description: "Glyph colour",
  },
  accent: {
    type: "color",
    default: "#5ef0ff",
    description: "Highlight block colour",
  },
} satisfies Schema;
