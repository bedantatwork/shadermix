import type { Schema } from "../../runtime/schema.js";

export const slug = "halftone-horizon";
export const name = "Halftone Horizon";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 5,
    default: ["#e8452f", "#ffd6df", "#2ea9f2", "#1d4fd1", "#0a2763"],
    description: "Rim, bright band, cyan band, blue, deep",
  },
  background: {
    type: "color",
    default: "#0d1b27",
    description: "Space colour behind the planet (the halftone dithers against it)",
  },
  dotSize: {
    type: "number",
    min: 2,
    max: 12,
    step: 1,
    default: 4,
    description: "Halftone cell size in CSS pixels",
  },
  horizon: {
    type: "number",
    min: 0.1,
    max: 0.9,
    step: 0.01,
    default: 0.48,
    description: "Height of the rim's peak (0 = bottom, 1 = top)",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Cloud drift speed",
  },
  mouseInfluence: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.3,
    description: "How much the cursor tilts the planet (0 = off)",
  },
} satisfies Schema;
