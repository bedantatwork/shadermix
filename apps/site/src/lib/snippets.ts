// Usage snippets (Astro / Webflow / Vanilla) for a component page. Shared by the
// build (initial render) and the Customize panel (live re-render on every
// change), so what's pasted always matches what's on screen. Kept tiny and
// dependency-free: it ships to the client.

export type SnippetLang = "astro" | "webflow" | "vanilla";

export function toPascalCase(value: string): string {
  return value
    .split("-")
    .map((part) => (part[0]?.toUpperCase() ?? "") + part.slice(1))
    .join("");
}

function toKebabAttr(key: string): string {
  return `sm-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

function formatPropsForJsx(props: Record<string, unknown>): string {
  return Object.entries(props)
    .map(([key, value]) => `${key}={${JSON.stringify(value)}}`)
    .join(" ");
}

function formatAttrsForHtml(props: Record<string, unknown>): string {
  return Object.entries(props)
    .map(([key, value]) => {
      const attrValue = Array.isArray(value) ? value.join(", ") : String(value);
      return `${toKebabAttr(key)}="${attrValue}"`;
    })
    .join(" ");
}

export function buildSnippets(
  slug: string,
  props: Record<string, unknown>,
): Record<SnippetLang, string> {
  const name = toPascalCase(slug);
  return {
    astro: `---
import { ${name} } from '@shadermix/astro';
---
<${name} ${formatPropsForJsx(props)} />`,
    webflow: `<div sm-effect="${slug}" ${formatAttrsForHtml(props)}></div>`,
    vanilla: `import { create${name} } from '@shadermix/core/${slug}';

const effect = create${name}(document.querySelector('#canvas'), ${JSON.stringify(props, null, 2)});`,
  };
}

// ---- minimal highlighter (github-dark-ish, matches the Shiki "Source" tab) ----

const TOKEN =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b-?\d+(?:\.\d+)?\b)|\b(import|from|const|true|false)\b|(<\/?[A-Za-z][\w]*|\/?>)|([A-Za-z_][\w-]*)(?==)|(---)/g;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Returns HTML with `<span class="tk-*">` tokens; the input is escaped. */
export function highlight(code: string): string {
  let html = "";
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    html += escapeHtml(code.slice(last, index));
    const kind = match[1]
      ? "str"
      : match[2]
        ? "num"
        : match[3]
          ? "kw"
          : match[4]
            ? "tag"
            : match[5]
              ? "attr"
              : "kw";
    html += `<span class="tk-${kind}">${escapeHtml(match[0])}</span>`;
    last = index + match[0].length;
  }
  return html + escapeHtml(code.slice(last));
}
