import type { Schema } from "../../runtime/schema.js";

export const slug = "neuro-noise";
export const name = "Neuro Noise";
export const category = "backgrounds";

export const schema = {
  color: {
    type: "color",
    default: "#532bed",
    description: "Vein colour (brightness is normalised, so any hue glows the same)",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Animation speed (1 = original)",
  },
  mouseInfluence: {
    type: "number",
    min: 0,
    max: 2,
    step: 0.05,
    default: 1,
    description: "How much the cursor bends the veins (0 = off, 1 = original)",
  },
} satisfies Schema;
