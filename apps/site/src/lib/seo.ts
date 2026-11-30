// SEO helpers (plan §8.7): indexing switch, absolute URLs, meta descriptions and
// JSON-LD builders. Pages pass data; Layout.astro renders the tags.
//
// Indexing is OFF unless the build sets SHADERMIX_INDEX=true. Preview deploys
// (workers.dev, branch previews) therefore send `noindex` and a disallow-all
// robots.txt, so a shared review link can't end up in search results. Flip it
// on for the production build at launch.

export const SITE_NAME = "Shadermix";
export const SITE_URL = "https://shadermix.com";
export const GITHUB_URL = "https://github.com/bedantatwork/shadermix";

export const INDEXABLE = import.meta.env.SHADERMIX_INDEX === "true";

export const ORGANIZATION = {
  name: "Windmark",
  url: "https://thewindmark.com",
} as const;

/** Absolute URL on the canonical domain for a path like "/components/fluid". */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** Trims to a meta-description length on a word boundary (Google shows ~155–160 chars). */
export function metaDescription(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[,.;:—–-]+$/, "")}…`;
}

export type JsonLd = Record<string, unknown>;

/** Serialises JSON-LD safe to inline in a <script> (no `</script>` break-out). */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const organizationRef = { "@id": `${SITE_URL}/#organization` };

/** Site-wide: who publishes Shadermix, and the site itself. On every page. */
export function siteGraph(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: ORGANIZATION.name,
        url: ORGANIZATION.url,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: organizationRef,
        inLanguage: "en",
      },
    ],
  };
}

/** Home: the library as a free developer application. */
export function softwareApplication(description: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: SITE_URL,
    description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    codeRepository: GITHUB_URL,
    publisher: organizationRef,
  };
}

export function faqPage(items: readonly { q: string; a: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Breadcrumbs from [name, path] pairs, home first. */
export function breadcrumbs(items: readonly [string, string][]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

export function componentSourceCode(component: {
  slug: string;
  title: string;
  description: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: `${component.title} — ${SITE_NAME}`,
    description: component.description,
    url: absoluteUrl(`/components/${component.slug}`),
    codeRepository: `${GITHUB_URL}/tree/main/packages/core/src/effects/${component.slug}`,
    programmingLanguage: ["TypeScript", "GLSL"],
    runtimePlatform: ["Astro", "Webflow", "JavaScript"],
    license: "https://opensource.org/licenses/MIT",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: organizationRef,
  };
}

export function componentList(components: readonly { slug: string; title: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: components.map((component, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: component.title,
      url: absoluteUrl(`/components/${component.slug}`),
    })),
  };
}

export function blogPosting(post: {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  authorName?: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    url: absoluteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    ...(post.authorName ? { author: { "@type": "Person", name: post.authorName } } : {}),
    publisher: organizationRef,
  };
}
