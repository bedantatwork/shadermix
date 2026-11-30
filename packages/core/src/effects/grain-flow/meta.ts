import type { Schema } from "../../runtime/schema.js";

export const slug = "grain-flow";
export const name = "Grain Flow";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 4,
    default: ["#14143a", "#3d3dff", "#8b6cff", "#5ef0ff"],
    description: "Deep tone, two mids, highlight",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Flow speed",
  },
  scale: {
    type: "number",
    min: 0.3,
    max: 4,
    step: 0.05,
    default: 0.75,
    description: "Zoom — higher means smaller folds",
  },
  warp: {
    type: "number",
    min: 0,
    max: 2,
    step: 0.05,
    default: 0.8,
    description: "How strongly the colours fold into each other",
  },
  grain: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.01,
    default: 0.35,
    description: "Film grain amount",
  },
  mouseInfluence: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.5,
    description: "How much the cursor stirs the gradient (0 = off)",
  },
} satisfies Schema;
