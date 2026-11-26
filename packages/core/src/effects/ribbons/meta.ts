import type { Schema } from "../../runtime/schema.js";

export const slug = "ribbons";
export const name = "Ribbons";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 3,
    default: ["#3d3dff", "#8b6cff", "#5ef0ff"],
    description: "Ribbon colours, blended along each ribbon's length",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 0.4,
    description: "Animation speed",
  },
  count: {
    type: "number",
    min: 1,
    max: 5,
    step: 1,
    default: 2,
    description: "Number of ribbons",
  },
  thickness: {
    type: "number",
    min: 0.04,
    max: 0.5,
    step: 0.01,
    default: 0.1,
    description: "Ribbon width",
  },
  bend: {
    type: "number",
    min: 0,
    max: 2,
    step: 0.05,
    default: 1,
    description: "How strongly the ribbons curve",
  },
  softness: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.45,
    description: "Edge softness: 0 = crisp, 1 = hazy glow",
  },
  rotation: {
    type: "number",
    min: -180,
    max: 180,
    step: 1,
    default: 25,
    description: "Overall direction in degrees",
  },
  grain: {
    type: "number",
    min: 0,
    max: 0.5,
    step: 0.01,
    default: 0.12,
    description: "Film grain amount",
  },
  mouseInfluence: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.3,
    description: "How much ribbons bend towards the cursor (0 = off)",
  },
} satisfies Schema;
