import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// Reads the real shader + factory source for "Source" tab display (plan §6.4's
// "own the code" model). Build-time only (Node fs) — never ships to the client.
// Canvas-2D effects (glyph-decode) have no shader, so `shader` is null for them.
export function readEffectSource(slug: string): { shader: string | null; factory: string } {
  const dir = resolve(process.cwd(), "../../packages/core/src/effects", slug);
  const shaderPath = resolve(dir, `${slug}.frag.glsl`);
  const shader = existsSync(shaderPath) ? readFileSync(shaderPath, "utf-8") : null;
  const factory = readFileSync(resolve(dir, "index.ts"), "utf-8");
  return { shader, factory };
}

/** First paragraph of an effect's README, as plain text — the fallback description when there's no CMS doc. */
export function readEffectSummary(slug: string): string {
  const readme = resolve(process.cwd(), "../../packages/core/src/effects", slug, "README.md");
  if (!existsSync(readme)) return "";
  const paragraph = readFileSync(readme, "utf-8")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("#") && !block.startsWith("```"));
  return (paragraph ?? "").replace(/\s+/g, " ").replace(/[*_`]/g, "");
}
