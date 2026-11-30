// robots.txt follows the same switch as the <meta name="robots"> tag (lib/seo.ts):
// disallow everything unless this build sets SHADERMIX_INDEX=true.
// A Sitemap line gets added here once the sitemap exists.
import type { APIRoute } from "astro";
import { INDEXABLE } from "../lib/seo";

export const GET: APIRoute = () => {
  const body = INDEXABLE
    ? "User-agent: *\nAllow: /\n"
    : "# Preview build: not for search engines.\nUser-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
