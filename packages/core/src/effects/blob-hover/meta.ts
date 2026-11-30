import type { Schema } from "../../runtime/schema.js";

export const slug = "blob-hover";
export const name = "Blob Hover";
export const category = "animations";

export const schema = {
  preset: {
    type: "enum",
    options: ["card", "section"],
    default: "card",
    description:
      "card: tight single-colour trail. section: wider trail mixing both colours (70/30)",
  },
  colors: {
    type: "colors",
    count: 2,
    default: ["#d6e860", "#96c6e8"],
    description: "Main puff colour, and the secondary colour used by the section preset",
  },
  blend: {
    type: "enum",
    options: ["multiply", "screen"],
    default: "multiply",
    description: "multiply tints light surfaces; screen glows on dark ones",
  },
  intensity: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Puff opacity multiplier",
  },
  speed: {
    type: "number",
    min: 0.25,
    max: 3,
    step: 0.05,
    default: 1,
    description: "How fast puffs drift and fade (1 = original timing)",
  },
} satisfies Schema;
