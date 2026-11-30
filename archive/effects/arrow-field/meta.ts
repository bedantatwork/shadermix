import type { Schema } from "../../runtime/schema.js";

export const slug = "arrow-field";
export const name = "Arrow Field";
export const category = "animations";

export const schema = {
  colors: {
    type: "colors",
    count: 2,
    default: ["#5ef0ff", "#8b6cff"],
    description: "Near colour (by the cursor), far colour",
  },
  mode: {
    type: "enum",
    options: ["toward", "away", "orbit"],
    default: "toward",
    description: "Arrows point at the cursor, away from it, or circle around it",
  },
  spacing: {
    type: "number",
    min: 16,
    max: 96,
    step: 1,
    default: 36,
    description: "Grid spacing (CSS px)",
  },
  size: {
    type: "number",
    min: 0.2,
    max: 0.9,
    step: 0.05,
    default: 0.5,
    description: "Arrow length as a fraction of the spacing",
  },
  thickness: {
    type: "number",
    min: 0.5,
    max: 4,
    step: 0.25,
    default: 1.5,
    description: "Stroke width (CSS px)",
  },
  radius: {
    type: "number",
    min: 60,
    max: 800,
    step: 10,
    default: 260,
    description: "How far the cursor's glow and pull reach (CSS px)",
  },
  speed: {
    type: "number",
    min: 0.1,
    max: 3,
    step: 0.05,
    default: 1,
    description: "How quickly arrows turn and the idle point drifts",
  },
  idle: {
    type: "boolean",
    default: true,
    description: "Drift on its own when there's no cursor",
  },
} satisfies Schema;
