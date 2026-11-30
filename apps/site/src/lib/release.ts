// Release state for the site's install instructions.
//
// Until the @shadermix/* packages are on npm, `npm i …` and the jsDelivr CDN URL
// 404. While this is false, the announcement bar says "preview" and every
// install surface shows a PrereleaseNote pointing to the Source tab, which works
// today. Flip to true right after the first npm publish; nothing else changes.
export const PACKAGES_PUBLISHED = false;

export const PRERELEASE_NOTE =
  "The npm packages and CDN script publish with v0.1, so these install steps won't work just yet. Until then, open any effect and copy its code from the Source tab.";
