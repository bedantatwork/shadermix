// Effects taken out of the library (see /archive/README.md). CMS content can still
// point at them, so the site hides their component docs and drops links to them,
// and live embeds of one show a stand-in instead of an empty box. Each value is
// that stand-in. Remove the CMS references, then the entries here can go too.
export const ARCHIVED_EFFECTS: Readonly<Record<string, string>> = {
  aurora: "polar-veil",
  "mesh-gradient": "grain-flow",
  "grain-gradient": "grain-flow",
  "arrow-field": "fluid",
};

export const isArchived = (slug: string): boolean => Object.hasOwn(ARCHIVED_EFFECTS, slug);

/** The effect to actually render for a slug: itself, or its stand-in if archived. */
export const liveEffect = (slug: string): string => ARCHIVED_EFFECTS[slug] ?? slug;
