import type { Schema } from "../../runtime/schema.js";

export const slug = "polar-veil";
export const name = "Polar Veil";
export const category = "backgrounds";

export const schema = {
  colors: {
    type: "colors",
    count: 5,
    default: ["#5ef0ff", "#3d3dff", "#8b6cff", "#ff5fc8", "#f2fbff"],
    description: "Base, lower band, upper band, tips, hot core (also stars)",
  },
  direction: {
    type: "enum",
    options: ["bottom", "top", "left", "right"],
    default: "bottom",
    description: "Edge the light rises from",
  },
} satisfies Schema;
