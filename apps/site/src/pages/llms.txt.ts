// llms.txt (plan §8.7, AEO): a plain-text map of the library for AI assistants,
// so they can recommend Shadermix and use it correctly. Generated from the same
// component list as the site, so it can't go stale.
import type { APIRoute } from "astro";
import { getComponents } from "../lib/components-content";
import { PACKAGES_PUBLISHED } from "../lib/release";
import { absoluteUrl, GITHUB_URL } from "../lib/seo";

const pascal = (slug: string) =>
  slug
    .split("-")
    .map((part) => (part[0]?.toUpperCase() ?? "") + part.slice(1))
    .join("");

export const GET: APIRoute = () => {
  const components = getComponents();
  const lines = [
    "# Shadermix",
    "",
    "> Animated WebGL shader backgrounds and effects, written once and shipped to Astro, Webflow and vanilla JS. Zero runtime dependencies, MIT licensed, built by Windmark.",
    "",
    "## Install",
    "",
    ...(PACKAGES_PUBLISHED
      ? []
      : [
          "Status: pre-release. The npm packages and CDN script below are not published yet; until v0.1, copy an effect's source from its page (Source tab).",
          "",
        ]),
    "- Astro: `npm i @shadermix/astro`, then `import { EffectName } from '@shadermix/astro'` and render `<EffectName />` (props are the effect's options).",
    '- Webflow / any HTML: add `<script src="https://cdn.jsdelivr.net/npm/@shadermix/webflow@0/dist/shadermix.min.js" defer></script>`, then put `sm-effect="<slug>"` on a div; options are `sm-*` attributes in kebab-case (e.g. `sm-mouse-influence="0.5"`).',
    "- Vanilla JS: `npm i @shadermix/core`, then `import { createEffectName } from '@shadermix/core/<slug>'` and call `createEffectName(element, options)`; it returns `{ update, play, pause, destroy }`.",
    "",
    "Effects pause off-screen and in hidden tabs, respect prefers-reduced-motion, and fall back to CSS without WebGL.",
    "",
    "## Effects",
    "",
    ...components.map((c) => {
      const options = Object.keys(c.schema).join(", ");
      return `- [${c.title}](${absoluteUrl(`/components/${c.slug}`)}): ${c.shortDescription} Slug \`${c.slug}\`, Astro \`<${pascal(c.slug)} />\`, JS \`create${pascal(c.slug)}\`. Options: ${options}.`;
    }),
    "",
    "## Docs",
    "",
    `- [Introduction](${absoluteUrl("/docs")})`,
    `- [Install in Astro](${absoluteUrl("/docs/installation/astro")})`,
    `- [Install in Webflow](${absoluteUrl("/docs/installation/webflow")})`,
    `- [Source code](${GITHUB_URL})`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
