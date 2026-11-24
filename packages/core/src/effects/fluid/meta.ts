import type { Schema } from "../../runtime/schema.js";

export const slug = "fluid";
export const name = "Fluid";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 3,
    default: ["#3d3dff", "#8b6cff", "#5ef0ff"],
    description: "Slow, medium and fast flow colours",
  },
  intensity: {
    type: "number",
    min: 0.1,
    max: 3,
    step: 0.05,
    default: 1,
    description: "Brightness: how quickly moving fluid reaches the fast colour",
  },
  force: {
    type: "number",
    min: 0,
    max: 3,
    step: 0.05,
    default: 1,
    description: "How hard the cursor pushes the fluid",
  },
  radius: {
    type: "number",
    min: 0.02,
    max: 0.4,
    step: 0.01,
    default: 0.12,
    description: "Size of the cursor's push, as a fraction of the height",
  },
  persistence: {
    type: "number",
    min: 0,
    max: 1,
    step: 0.01,
    default: 0.7,
    description: "How long the flow keeps moving before it settles",
  },
  resolution: {
    type: "number",
    min: 0.1,
    max: 1,
    step: 0.05,
    default: 0.5,
    description: "Simulation detail relative to CSS pixels (lower is faster)",
  },
  iterations: {
    type: "number",
    min: 4,
    max: 40,
    step: 1,
    default: 20,
    description: "Pressure solver steps (higher swirls more cleanly, costs more)",
  },
  autoDemo: {
    type: "boolean",
    default: true,
    description: "Drift on its own when nobody is moving the cursor",
  },
  autoSpeed: {
    type: "number",
    min: 0,
    max: 2,
    step: 0.05,
    default: 0.5,
    description: "Speed of the idle drift",
  },
} satisfies Schema;
