import type { Schema } from "../../runtime/schema.js";

export const slug = "silk-lines";
export const name = "Silk Lines";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 3,
    default: ["#5ef0ff", "#8b6cff", "#3d3dff"],
    description: "Line colours, cycled slowly across the field",
  },
  speed: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 0.3,
    description: "Wave speed",
  },
  colorSpeed: {
    type: "number",
    min: 0,
    max: 5,
    step: 0.1,
    default: 1,
    description: "How fast the colours cycle (0 = static)",
  },
  lineCount: {
    type: "number",
    min: 10,
    max: 200,
    step: 1,
    default: 72,
    description: "Number of lines across the height",
  },
  lineWidth: {
    type: "number",
    min: 0.5,
    max: 4,
    step: 0.1,
    default: 1.3,
    description: "Line width in CSS pixels",
  },
  glow: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.6,
    description: "Soft bloom around each line",
  },
  warp: {
    type: "number",
    min: 0,
    max: 2,
    step: 0.05,
    default: 1,
    description: "How much the lines fold and ripple",
  },
  rotation: {
    type: "number",
    min: -180,
    max: 180,
    step: 1,
    default: -30,
    description: "Line direction in degrees",
  },
  mouseInfluence: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.3,
    description: "Brightness of the light that follows the cursor (0 = off)",
  },
} satisfies Schema;
