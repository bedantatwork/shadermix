# Shadermix — Progress Log

> Append-only. Newest entry on top. One entry per session or milestone close.
> Format: date, what shipped, decisions made, open questions, next steps.

---

## 2026-12-01 — Cloudflare deploy + domain

**Shipped:**
- The first Workers Builds deploy succeeded (build `60c8f558`). The settings
  match the plan: root `/apps/site`, `pnpm --filter "site..." build`,
  `npx wrangler deploy`, no build variables, so the site stays noindex.
- In Cloudflare's UI the root directory field is called **"Path"**, under
  Advanced settings.
- `shadermix.bedantaofficial19.workers.dev` exists but its toggle is off. Not
  for sharing: the subdomain exposes Bedant's Gmail handle.
- shadermix.com zone added to Cloudflare (Free plan). All 8 imported
  Namecheap records were deleted: the parking A/CNAME and the email-forwarding
  MX/SPF records. Bedant doesn't use @shadermix.com email.
- At Namecheap, the nameservers are now `dave.ns.cloudflare.com` and
  `meera.ns.cloudflare.com`; the .com registry confirms the change. DNSSEC
  was off.
- Bot settings: Allow for all. **Bot Preference Sync is off**, so the
  robots.txt our build generates stays the only source.

- Custom domains `shadermix.com` and `www.shadermix.com` are attached to the
  Worker and live. The 9 component pages, their JS and the 404 page all
  check out, and the site is still noindex.

### Later the same day — v0.1.0 published to npm

**Decision (Bedant):** go straight to `0.1.0` as `latest`, skipping the
plan's alpha step.

- Ran `changeset version`, which bumped core, astro and webflow to 0.1.0 and
  generated their CHANGELOGs. The changesets `ignore` list had included
  `playground-webflow`, which isn't a package, and that broke the command, so
  it was removed.
- Added a README to each package, plus homepage, repository and bugs fields.
- Before publishing, the packed tarballs were tested in a fresh Astro 6
  project. Components, auto-init and the CDN bundle all started effects in
  headless Chrome.
- **Gotcha:** `@shadermix/core/auto` only starts effects that are already
  registered. An npm user also needs `import "@shadermix/core/effects"`; the
  Webflow bundle already does both.
- Bedant published from Terminal with `npm publish <tgz> --access public` and
  passkey auth. "Being processed" meant 1–2 minutes of delay, not a staged
  approval. jsDelivr cached the earlier 404 for `@0`; purging
  `purge.jsdelivr.net/npm/@shadermix/webflow@0/dist/shadermix.min.js` fixed it.
- Ran a check after publishing: `npm i` from the registry builds, and the CDN
  script runs the effects.
- `PACKAGES_PUBLISHED = true`, so the prerelease notes are gone from the site
  and from llms.txt.

**Next:**
- Redirect www → apex: it serves 200 today instead of redirecting. Use a
  Cloudflare Redirect Rule.
- Turn off both workers.dev URLs.
- Set up npm trusted publishing (OIDC) and `release.yml` for future releases.
- Sanity cleanup for the archived effects.
- Pick a launch date and set `SHADERMIX_INDEX=true`.

---

## 2026-11-30 — Status check on open items

**Status:** No code changes. Dev server runs (`pnpm --filter site dev` →
localhost:4321). `main` is 17 commits ahead of origin, still unpushed. The
29 Nov launch target has passed, so a new date is needed.

**Backfilled (27 Nov, commits `bd6eb20`, `76c81af`):** `halftone-horizon`
(original; colour halftone planet horizon, Hoskins hash MIT) and
`glyph-decode` (original; canvas 2D image → stipple + ASCII decode; Pexels
demo image, site/playground only). Both are credited in `CREDITS.md`.

**Checked today:**
- Bedant confirmed that all effects run correctly in a real browser.
  ✅ The motion review is done.
- npm: `shadermix@0.0.1` is live (`latest`). ✅ Closed.
  `@shadermix/core` is not published yet (expected).
- Sanity (`qphpshsf/production`): component docs exist only for aurora,
  grain-gradient and mesh-gradient. `/components/` returns 404 for
  ribbons, silk-lines, neuro-noise, polar-veil, fluid, halftone-horizon and
  glyph-decode (7 docs needed).
- neuro-noise / polar-veil copyright years: still unconfirmed. CodePen
  returns 403 to automated fetches, so Bedant must check the pens in a browser.
- Cloudflare: not started. wrangler isn't installed and no login exists.

**Open:** copyright years; 7 Sanity component docs; push to GitHub;
Cloudflare deploy; whether to hide placeholders and sample posts for the
manager demo; new launch date.

**Next:** draft the Sanity docs → push → Cloudflare deploy.

### Later the same day — Customize panel (plan §8.5)

**Shipped** (`dd0787b`, `b240300`, `7ef30f6`). lint, typecheck, tests (20),
site build (30 pages) and size-limit are all green.
- `@shadermix/core/auto` now exports `getInstance(el)`, also available as
  `window.Shadermix.getInstance`. Added a changeset (core + webflow minor).
- Effects with no Sanity doc get a page built from their meta and the first
  paragraph of their README. All 10 `/components/*` pages now return 200. A
  CMS doc still takes precedence when one exists.
- `CustomizePanel.astro` sits under the live preview. Its controls are
  generated from the effect schema: slider cell, switch, select, colour
  swatches. Updates are batched to one per animation frame. It also has
  Reset and Copy code (copies the active tab's snippet).
- Usage snippets come from `lib/snippets.ts`, shared by the build and the
  panel, and use a tiny github-dark-style highlighter instead of Shiki, so
  they update live. The Source tab still uses Shiki.
- Checked with headless Chrome over CDP on polar-veil, ribbons, glyph-decode,
  fluid and neuro-noise: controls → effect + snippets, Reset works, no errors.

**Needs review (Bedant):** the slider, switch and swatch styles are mine. The
style guide only defines text inputs, so these need a design pass.

**Not done yet:** presets dropdown (from Sanity), colour +/− (needs runtime
support for a variable colour count), and saving settings to the URL for
sharing.

### Later still — grain-flow effect

**Shipped:** `grain-flow`, from Bedant's handoff zip (original; four-colour
domain-warped gradient with film grain and a cursor swirl; inspired by React
Bits' "Grainient" demo, with no code viewed). Changes from the zip:
- Colours are converted to sRGB in `index.ts`, so the shader's
  `pow(1/2.2)` is gone.
- The pointer is eased per instance (0.06 per frame, as in the preview).

Size is 4.38 / 4.5 KB. There's no Sanity doc, so its page uses the fallback,
and its Customize panel works. That makes 11 effects.

**Notes:** the preset ideas in the zip ("Liquid marble" with scale 1.2 and
warp 1; "Sunset" with `#1a0b2e, #ff5fc8, #ff8a3d, #ffe27a` and grain 0.5) are
waiting on the presets dropdown or a Sanity doc. After adding an effect,
restart the dev server: it caches `@shadermix/core`'s exports.

### Later still — blob-hover effect

**Shipped** (`b962887`): `blob-hover`, Bedant's own tuned hover script.
**Decision:** Bedant confirmed he owns it and can release it under MIT.
- Canvas 2D, mouse only, zero idle cost. Ported to TS with the tuned values
  unchanged.
- New `blend` option: `multiply` (the original, for light surfaces) or
  `screen` (for dark ones; Bedant chose this over keeping multiply only).
- The scoped CSS is injected from JS, so the Webflow bundle doesn't need a
  stylesheet.
- It starts on the first mouse move if it was created under the cursor
  (gallery cards).
- The site preset is section + screen + fx blue/cyan, intensity 2.
  Animation-type pages show a "Move your cursor here" hint.
- Size is 2.75 / 3.5 KB. That makes 12 effects; it's the first in
  `animations`.
- Checked with real mouse events over CDP: trail on the dark site stage,
  multiply on a light card in the Webflow playground, and every panel
  control.

**Open:** the `animations` category has no Sanity category doc, so the
fallback title is "Animations".

### Later still — arrow-field effect

**Shipped:** `arrow-field`. It's a grid of arrows that turn toward, away from
or around the cursor in a ripple, with an idle drift when there's no cursor.
Canvas 2D and transparent, size 2.29 / 3 KB. That makes 13 effects.
- **Provenance:** Bedant owns it. The zip's notes say it's a fresh
  implementation written in the design chat, not his earlier
  `arrow-field.js` (that source wasn't available there). He may want to
  compare it with the old one.
- **Changes from the zip:** it's ported to TS; the loop stops entirely
  off-screen or when paused (the original spun idle frames); play/pause
  added; CSS injected from JS.
- The "Move your cursor here" hint on component pages now shows only for
  hover-only effects (blob-hover), since arrow-field is never blank.
- **Ideas from the zip's notes, not built:** a `shape` enum (arrow / line /
  chevron / dot) and a click pulse.

### Later still — /components gallery: posters + partner card

**Shipped:**
- **Poster frames:** every gallery card shows a captured frame of its effect
  until hovered, then fades to the live effect (plan §8.6).
  - Re-capture with `pnpm --filter site posters [slug…]` while the dev
    server runs. The script drives headless Chrome over CDP with no deps.
    blob-hover, arrow-field and fluid get a scripted mouse path first.
  - **New effects need a poster run.** Without one, the card falls back to
    the glyph fill.
  - Posters total ~750 KB (silk-lines and glyph-decode are the heavy ones)
    and are lazy-loaded.
- **Agency partner card:** Windmark (logo `public/images/partners/windmark.svg`,
  "Learn more" → thewindmark.com), placed under "Brought to you by" at the top
  of the Sponsors box. It's styled after Windmark's site (sky gradient, navy
  type, blue button) on purpose, as an exception to the monochrome chrome.
- ESLint now knows Node globals in `**/scripts/*.mjs`.

**Gotcha:** never pass Chrome `--force-prefers-reduced-motion=0`. Any value
forces reduced motion, so effects render a still first frame.

Follow-up the same day: the "Learn more" hover is now smooth (a highlight
layer fades in; gradients can't transition). A light sweeps once around the
partner card every 7 s (`@property` angle, off under reduced motion). The
Silver tier is gone, and the right rail is sticky like the left panel.

### Later still — archive + new home hero

**Decision (Bedant):** aurora, mesh-gradient, grain-gradient (the M1 trio)
and arrow-field aren't good enough to ship, so they're **archived**.
- The code is in `archive/` (see its README for how to restore one). None
  was published, and 9 effects remain.
- **CMS still references them:**
  - component docs for the first three
  - embeds in the Introduction doc and 4 posts
  - related-component links in 5 posts
  - prose in docs and the changelog

  The site copes via `lib/archived.ts`: docs are hidden, links dropped, and
  embeds render a stand-in (aurora → polar-veil, gradients → grain-flow).
  Proper CMS cleanup is waiting on Bedant's OK.
- **Home hero rotation:** Fluid, Neuro Noise, Polar Veil (Bedant cut it to
  3). The install snippets and FAQ now use grain-flow.
- `apps/studio/seed/*.ndjson` still mention aurora. They're historical
  seeds, left as is.

**Next:** grow the library beyond shaders (text effects and DOM
animations, handoff guide §7), and clean up the CMS references.

### Later still — /sponsor page

**Shipped:**
- `/sponsor` page with sections: why we built it, who you'll reach, about
  Windmark, pricing "tiers open soon". Every call to action is
  `mailto:bedant@windmark.co`.
- The Windmark card is now `components/PartnerCard.astro` (stack and wide
  layouts), used in the components rail, the home Diamond slot and
  `/sponsor`.
- All sponsor links point to `/sponsor`.

**Copy notes for Bedant to review:** the Windmark facts are only from their
homepage (B2B website and brand agency, end to end, live in under a month,
120+ teams). There are no promises on reply times or early-sponsor perks.
Tier placements describe today's slots (Diamond: home + components rail;
Silver: home).

### Later still — home "Why not write your own?"

New home section 04 (after "Why Shadermix"). It answers "anyone can write a
shader now" with an honest side-by-side: writing it yourself vs Shadermix,
on iterations/AI tokens, performance, Astro/Webflow wiring, edge cases and
later changes. The claims were checked against `create-shader-effect.ts`.
Later eyebrows were renumbered 05–08.

### Session close (30 Nov)

**State:** all work committed locally. `main` is **42 commits ahead of
origin, unpushed**. The library has 9 effects: fluid, ribbons, silk-lines,
neuro-noise, polar-veil, halftone-horizon, glyph-decode, grain-flow,
blob-hover. Four are archived in `archive/`.

**Shipped today:**
- Customize panel with live snippets
- fallback component pages
- grain-flow, blob-hover, (arrow-field → archived)
- gallery poster frames
- Windmark partner card (components rail + home Diamond)
- sticky sponsors rail
- archive of the M1 trio
- 3-effect home hero
- `/sponsor` page
- "Why not write your own?" home section

**Open, for Bedant:**
1. **Push to GitHub** (42 commits).
2. **Sanity cleanup** for the archived effects: unpublish their 3 component
   docs, and swap embeds and related links in the Introduction doc and 5
   posts. `lib/archived.ts` covers it until then. Waiting on his OK; do it
   as drafts.
3. Confirm the neuro-noise / polar-veil licence years on CodePen. Automated
   fetches get a 403.
4. Review the copy on `/sponsor` and the why-not-DIY section.
5. Design pass on the panel controls (the style guide has no
   slider/switch/swatch).
6. Cloudflare deploy; new launch date (29 Nov has passed).
7. Presets dropdown (incl. the grain-flow presets from its zip); colour +/−.
8. Grow the library: text effects and DOM animations via handoff §7.

### SEO foundation + pre-push check-up (30 Nov, evening)

**Shipped** (`3315d9a`):
- `lib/seo.ts` plus the layout render meta descriptions, canonical URLs,
  Open Graph/Twitter tags and JSON-LD (Organization, WebSite,
  SoftwareApplication, FAQPage, ItemList, SoftwareSourceCode, BlogPosting,
  BreadcrumbList).
- Keyword titles per page type, `/robots.txt` and `/llms.txt`.

**Decision:** indexing is **opt-in**. Without `SHADERMIX_INDEX=true` every
page is noindex and robots.txt disallows all, so previews are safe. Turn it
on only for the shadermix.com production build (see `apps/site/.env.example`).

**Deferred to Bedant:** the sitemap and the share image (og:image), since
the logo may change.

**Check-up results:**
- lint, typecheck, tests (20), build (30 pages) and size-limit all green.
- 69 JSON-LD blocks valid; 0 broken internal links; the index switch works
  both ways.
- No secrets in tracked files, and `.env` is ignored.

**Known content issues, for the team to review:**
- The announcement bar says "v0.1 is out", but nothing is published yet.
- Install snippets (`npm i @shadermix/astro`, the jsDelivr CDN URL) 404
  until the packages are published.
- The home page and Introduction doc mention "text animations", but none
  exist yet.
- Testimonials and the open sponsor slots are placeholders, and the blog
  posts are samples.

**Fixed before Cloudflare (Bedant's call):** issues 1 and 2 above. With
`PACKAGES_PUBLISHED = false` (`lib/release.ts`):
- the announcement says "Preview build"
- install surfaces show a pre-release note pointing to the Source tab, plus
  "Soon" tags
- `llms.txt` says the packages are unpublished

**After the first npm publish, set it to `true`.** Then the jsDelivr URL
needs checking: the webflow bundle path is `dist/shadermix.min.js`.

**CI fixed:** GitHub CI had failed on every push since 19 Nov.
- Node 20 was too old for Astro 6, which needs >=22.12. Node is now pinned
  via `.nvmrc` (22), which Cloudflare's build reads too.
- Typecheck ran before the packages were built, so `dist/` types were
  missing on a fresh checkout. CI now builds the packages first.

The first green run is `7c27877`. Everything is pushed, and `main` matches
origin.

**Cloudflare prep:** `apps/site/wrangler.jsonc` (static assets from
`./dist`, 404 page) is pushed, along with a new `src/pages/404.astro`.
Instead of `wrangler login` or tokens, we're using **Workers Builds via the
GitHub integration**, which auto-deploys on every push to main.

**Tomorrow morning (Bedant), in the Cloudflare dashboard:**
1. Compute → Workers & Pages → Create → Import a repository.
2. Connect GitHub with access to the shadermix repo only.
3. Enter the settings:
   - name `shadermix`
   - branch `main`
   - build command `pnpm --filter "site..." build`
   - deploy command `npx wrangler deploy`
   - root directory `apps/site`
   - **no env vars**, so the deploy stays noindex
4. Deploy, and you get a `shadermix.<name>.workers.dev` link.

Then send Claude the link (or any build-log error). Claude checks the live
site, and Bedant shares it with the team for feedback.

**If the first build fails, likely suspects:**
- pnpm version (`packageManager` is pnpm@12.21.0)
- root-directory install in the monorepo

---

## 2026-11-26 — Four new effects + effect handoff workflow

**Status:** Committed locally, not pushed (main is now well ahead of origin).
lint/typecheck/test(20)/build/size-limit green. Effects checked only via
headless-Chrome screenshots — Bedant to review motion in a real browser.

**Shipped:**
- `ribbons` (original): soft glowing bands that bend and sweep, twisting rim
  highlight, grain, cursor pull. Look inspired by React Bits "Color Bends" —
  code written from scratch.
- `silk-lines` (original): dense CSS-pixel-crisp lines folding like silk under
  a drifting light band; matches React Bits "LineWaves" controls (lineCount,
  lineWidth, glow, colour cycling). Now the **home page final-CTA background**
  (replaced the quiet aurora).
- `neuro-noise` (adapted, MIT — Ksenia Kondrashova's CodePen): colour converted
  back to sRGB inside the effect so the normalised hue matches the design;
  pointer eased per instance (framerate-independent).
- `polar-veil` (adapted, MIT — Alexander Nemankov's "Aurora Borealis" pen +
  Ashima/Gustavson simplex noise + Dave Hoskins hash): aurora curtains from any
  edge (`direction`), stars, ice glints.
- Runtime: `applyUniforms` now also receives `FrameInfo` (backward compatible).
- `CREDITS.md` now has real entries; `THIRD_PARTY_NOTICES.md` added to core and
  webflow packages (in `files`) so MIT notices ship to npm/CDN.
- `docs/EFFECT_HANDOFF.md` + `docs/effect-preview.html`: spec + preview harness
  for designing effects in claude.ai and handing over a zip.
- `packages/webflow/dist` rebuilt (was empty).

**Decisions:**
- Bedant designs new effects in claude.ai web, hands Claude Code a zip per
  `docs/EFFECT_HANDOFF.md` (folder per slug: `.frag.glsl`, `meta.json`, README,
  preview.html, notes.md). Claude reads everything, checks licensing, wires it in.
- Never run `npx shadcn add @react-bits/...` — copying React Bits source is
  off-limits; matching a *look* with original code is fine.
- MIT-adapted code is allowed with full notices in CREDITS + THIRD_PARTY_NOTICES.
- Size-limit per entry (includes ~3 KB runtime): ribbons/silk-lines/neuro-noise
  4.5 KB, polar-veil 5.5 KB (simplex noise; kept attribution comments).

**Open questions:**
- Copyright years in the neuro-noise and polar-veil licences say 2026 (likely
  guessed in the web chat) — Bedant to confirm on the pens, then fix
  CREDITS/notices/headers.
- `/components/{ribbons,silk-lines,neuro-noise,polar-veil,fluid}` 404 until
  each has a Sanity `component` doc — offer to draft them.
- polar-veil "Nordic" palette (`#00ff88, #00f0ff, #7c3aed, #d946ef, #ffffff`)
  → Sanity preset once the doc exists.
- Still from before: Cloudflare deploy, hide placeholders/sample posts for the
  manager demo, confirm npm `shadermix@0.0.1` is live.

**Next:** Bedant reviews the new effects in Chrome (playground:
`python3 -m http.server 8080` from repo root →
`localhost:8080/apps/playground-webflow/`), more effect zips, Sanity docs for
new effects, push, Cloudflare deploy.

---

## 2026-11-24 (afternoon) — GSAP intro + fluid effect (backfilled 26 Nov)

Logged after the fact from commits `e85c4d3`, `6e93512`, `d0f2855`: GSAP home
intro, scroll reveals and Lenis smooth scroll (site only); `fluid` effect
(stable-fluids solver, half-float targets) + generic multi-pass effect host;
fluid leads the home hero rotation.

---

## 2026-11-24 (morning) — Plan change, npm names secured

**Status:** No code changes. Dev server checked (all main routes 200). The 7
local commits from 19 Nov are still unpushed.

**Plan change (Bedant):** Bedant will design and build the remaining effects
and components (plan M2 effects and the §8.5 playground) — "they are the
sauce". Claude stays out of them until handed over. Today's order instead:
1. GSAP reveal animation on the home page (reference coming from Bedant).
2. Bedant reviews on localhost → push to GitHub.
3. Deploy to Cloudflare Workers so Bedant's manager can see it. Proposed:
   temporary `workers.dev` URL with noindex, not shadermix.com yet.
SEO/AEO (M4) comes later.

**Decisions:**
- GSAP is approved, for `apps/site` only. `@shadermix/core` stays zero-dep.
- Reveal must keep content visible without JS and respect reduced motion.

**npm:**
- `@shadermix` org created, owner `bedantsaikia`. Account 2FA is
  `auth-and-writes` with a passkey.
- Unscoped `shadermix` name reserved with a placeholder `0.0.1` (README
  only, links to the public repo) for the future `npx shadermix add` CLI.
  The source lived in the session scratchpad, not the repo. Right after
  publishing, the registry showed only `0.0.0-stage` — confirm `0.0.1` is
  live (check npmjs.com → Staged Packages if it isn't).
- Publishing needs Bedant's passkey, so `npm publish` must be run in the
  macOS Terminal app. The `!` prompt fails with EOTP; `npm login` works there.
- npm is ending direct publishing with 2FA-bypass tokens around Jan 2027 →
  plan §8.8's `release.yml` must use **trusted publishing (OIDC)** instead of
  an `NPM_TOKEN` secret. Still to check: whether a new package must be
  published once by hand before trusted publishing can be enabled.

**Open:** Cloudflare account exists? (then `npx wrangler login`). Hide the
placeholder testimonials/sponsors and sample posts for the manager demo?
Hero reveal only, or scroll reveals too? `packages/webflow/dist` is empty —
rebuild before any Webflow testing.

**Next:** home page reveal animation from Bedant's reference.

---

## 2026-11-19 (late afternoon) — Every remaining page designed

**Status:** All site pages now use the style guide. Committed locally
(`0db8c6c`), not pushed. lint/typecheck/test(20)/build green; checked via
headless-Chrome screenshots at 1440px and 390px.

**Shipped:** docs (3-column, "On this page", pager, mobile toggle menu), blog
index + tag pages (featured post with live effect, tag pills, card grid),
article page (share buttons, author/date rail, scroll-spy "Jump to
section", components used, more posts), component detail (live preview stage,
pill tabs, responsive props table, facts rail), changelog. Bedant's Sanity
blog screenshots were used for structure only. Shared styles in
`system.css`: `.sm-prose`, `.sm-codeblock`, `.sm-page-head`, `.sm-pill`,
`.sm-tag`, `.sm-avatar`.

**Fixed along the way:** footer looked unstyled for Bedant — the dev server
was serving a *stale cached* copy of the old footer CSS; fix = restart dev
with `rm -rf apps/site/node_modules/.vite`. If a page looks half-styled
locally after a big rewrite, restart dev before debugging code.
`<details>` can't be force-opened by CSS once JS closes it → docs mobile menu
uses a button + class instead. Flex items need `min-width: 0` or long code
lines widen the page.

**Decisions:** component detail preview + snippets use the fx-spectrum
preset (what you see = what you paste); props table still lists true library
defaults. Avatars are initials on a white cell (no photos needed).

**Still open:** same list as below (glyph-matrix/dither effects, core default
colours, placeholders), plus: authors have no `role` field yet for the
article byline, and posts have no cover images.

---

## 2026-11-19 (afternoon) — Design system + home page + gallery restyle

**Status:** Built, committed locally (not pushed), awaiting Bedant's visual
review at localhost:4321. Checked via headless-Chrome screenshots at 1440px
and 390px (Claude in Chrome extension wasn't connected). lint/typecheck/test
(20)/build green.

**Design source:** Bedant's Claude Design exports in
`design-refs/claude-design/{home,components,style-guide}` (desktop only).
This resolves the home-page [DESIGN REF] and plan §13's styling question:
**plain CSS tokens, no Tailwind.**

**Shipped:**
- `styles/tokens.css` = style-guide tokens. Old `--sm-*` names are kept as
  aliases → docs/blog/changelog/detail pages restyle automatically, but each
  still deserves its own design pass later.
- `styles/system.css` = the design bundle's `sm-*` classes + mobile rules
  (style guide: display type → ~60% on mobile, mono ≥ 11px).
- Header (pixel mark, mono nav, mobile menu), Footer (full on home, slim
  elsewhere), Home (all 8 sections), `/components` restyled — filtering logic
  unchanged.
- `lib/brand-presets.ts`: effects shown on the site use the fx spectrum
  (blue/violet/cyan) instead of the library defaults.

**Gotchas hit:** a `*/` inside a CSS comment path silently killed the first
rule of system.css; Prettier reformats JSX inside `<pre>` (adds whitespace) —
code windows now render via `set:html` on the `<pre>`, and styles for
injected markup must be `:global()`.

**Open / for Bedant:**
- Hero mockup rotates Glyph Matrix / Aurora / Dither Field — only Aurora
  exists. Rotation uses Aurora / Mesh / Grain for now. Build glyph-matrix +
  dither as real effects? (They fit the brand: "glyph field" is the signature.)
- Library default colours (`#5227FF/#7CFF67/…`) still show on the component
  detail pages and docs embeds. Change core defaults to the fx spectrum?
- Placeholders still in: testimonials, sponsors, footer subscribe (not wired
  to any provider), pricing copy as designed.
- Nav uses Components/Docs/Changelog/Blog site-wide (home mockup had
  Docs/Why/Pricing/FAQ anchors).
- Desktop gallery previews play on hover only (plan §8.6 perf rule); mockup
  shows them always animating.

**Next:** Bedant reviews → fixes → push → Cloudflare deploy.

---

## 2026-11-19 — Sanity connected for real; site reads live content

**Status:** Done. Dataset seeded, site builds all 16 routes from Sanity,
lint/typecheck/test(20)/build green. Pushed to GitHub.

**The "can't get in" problem was identity, not the org.** Same email, two
Sanity accounts: "Bedant saikia" (email/password — owns the Shadermix org) and
"Bedanta Saikia" (Google — auto-created on 18 Nov when "Continue with Google"
was clicked during MCP OAuth; empty org). Both the MCP and the local CLI were
on the Google one. Fix: `/mcp` → Sanity → clear auth → re-auth with
email/password; CLI: `npx sanity logout` then
`npx sanity login --provider sanity` (the `!` prompt can't drive the
provider arrow-key menu). **Always log into Sanity with email/password, never
Google.** The stray Google account can be deleted whenever.

**Shipped:**
- Last session's uncommitted Sanity swap, now committed: `lib/sanity.ts`
  (dependency-free GROQ GET against the public dataset — no `@sanity/client`
  needed), the four `lib/*-content.ts` modules querying Sanity with identical
  return shapes, `codeBlock` object type, seed file.
- `@shadermix/core` exports gained a `default` condition (+ changeset) so the
  Sanity CLI's schema loader can resolve it.
- Schema deployed via `npx sanity schema deploy` (local Studio = use CLI, not
  the MCP `deploy_schema` tool).
- 15 seed docs imported via `sanity dataset import` (published, not drafts).

**Gotcha worth remembering:** document `_id`s containing a `.` (e.g.
`category.backgrounds`) are **private paths** in Sanity — invisible to
unauthenticated queries even on a public dataset. First import "succeeded" but
the site saw 0 docs. Seed now uses hyphens (`category-backgrounds`). Never use
dots in IDs for content the site reads.

**Open:** Cloudflare Workers vs Pages (recommend Workers). Home page still
blocked on a design reference. Studio not yet deployed to
`shadermix.sanity.studio`. A rebuild trigger (Sanity webhook → Cloudflare
deploy hook) will be needed once hosted, since content is fetched at build.

**Next:** home page (needs design ref), then Cloudflare deploy.

**Later the same session:**
- **Studio had no content editor** — `sanity.config.ts` only loaded
  `visionTool()`; in Sanity v3, configuring plugins means `structureTool()`
  must be added explicitly. Added it with a grouped sidebar (`structure.ts`:
  Components/Categories · Blog posts/Authors/Tags · Docs/Changelog/Pages ·
  Site settings) and `siteSettings` as a true singleton (hidden from "Create
  new", publish/discard/restore actions only). Bedant confirmed it works.
- **5 sample blog posts** + `Tutorials`/`Performance` tags imported from
  `apps/studio/seed/sample-posts.ndjson`. All IDs prefixed `post-sample-` —
  **delete them before launch** (they will show on the live site otherwise).
  All 22 docs pass `sanity documents validate`.
- sanity.io/manage never lists documents — content is only visible in the
  Studio (`pnpm --filter studio dev` → localhost:3333, log in with email).
- Astro dev server reads Sanity once at startup (module-level await), so
  Studio edits need a dev-server restart to show up locally.
- Bedant is reviewing the existing pages at localhost:4321 to plan the home
  page design. Gallery filter interaction still unconfirmed in a browser.

---

## 2026-11-18 — Sanity project created (setup in progress)

**Status:** Sanity project exists; MCP connected but not yet authenticated.
Site still runs entirely on the mock content layer — nothing swapped yet.

**Facts worth keeping:**
- Sanity **project ID: `qphpshsf`**, dataset `production`, org "Shadermix",
  currently on a 30-day trial. Project ID is not a secret (it ships in
  client-side code), so it's fine in this file.
- `apps/studio/.env` written with the real project ID + dataset. Gitignored —
  confirmed via `git check-ignore`. A fresh clone needs this file recreated
  from `.env.example`.
- Sanity MCP added at user scope in `~/.claude.json`:
  `{"Sanity": {"type": "http", "url": "https://mcp.sanity.io"}}`.

**Correction to an earlier assumption:** the local npm package
`@sanity/mcp-server` is **deprecated** — `npm view` reports "DEPRECATED: Use
the remote MCP server at https://mcp.sanity.io instead." The current setup is
a hosted HTTP server using **OAuth**, so no API token is needed and no secret
has to be handled. Don't go looking for a token-based local-server setup.

**Also worth knowing:** Sanity's own onboarding panel tells you to run
`npm create sanity@latest` and `create-next-app`. **Do not run those here** —
they scaffold a fresh Next.js app plus a second Studio in a new folder, which
would collide with the existing `apps/studio` (schemas already written) inside
this Astro monorepo. That panel assumes a greenfield start.

**Next steps, in order:**
1. Restart Claude Code so the Sanity MCP tools load (Sanity's docs: the server
   is available "the next time you run Claude Code"), then `/mcp` → Sanity →
   Authenticate (OAuth, opens a browser).
2. Deploy the schema manifest so the dataset knows the document types.
3. Seed the drafted content from `apps/site/src/lib/*-content.ts` into the
   dataset, so the Studio starts populated rather than empty.
4. Add `@sanity/client` to `apps/site`, write GROQ queries, swap the four
   `lib/*-content.ts` modules from mock data to real fetches. Return shapes
   stay identical — no page code should need to change.
5. `npx sanity login` + deploy the Studio to `shadermix.sanity.studio`.

---

## 2026-11-18 — M3 (rest): docs, changelog, blog, slug-link gate

**Status:** Built and verified (lint/typecheck/test/build/size green, all 16
routes serving). Bedant signed off on the session and paused here.

**Still worth a look when work resumes:** the gallery search/category/sort
interaction at `/components` was never exercised in a real browser — it's
client-side behaviour I can't run myself, and Bedant stepped away before
clicking through it. Treat it as built-but-unconfirmed, not verified. The
drafted docs and blog copy also still need Bedant's edit for voice before
anything launches.

**Sanity is still not connected, and didn't need to be.** Everything here is
routes + rendering against the mock content layer. When the Sanity project
exists, the swap is: replace the bodies of `lib/*-content.ts` with
`@sanity/client` GROQ calls. Return shapes and all page code stay as-is.

**Shipped:**
- **Portable Text renderer** (`lib/portable-text.ts` + `PortableText.astro`).
  This is the piece that makes the Sanity swap cheap: all mock content is
  authored in genuine Portable Text shape (blocks, spans, marks, markDefs),
  so real GROQ output drops straight in. Supports h2–h4 (with slugified
  anchor ids), paragraphs, blockquotes, bullet/number lists, `strong`/`em`/
  `code` marks, links (external ones get `target=_blank rel=noreferrer`),
  plus the two custom block types from plan §8.3: `code` (Shiki-highlighted
  via Astro's built-in `<Code>`, with optional filename label) and
  `shadermixEmbed` (a live effect inside article body copy).
  - Portable Text encodes list items as a *flat run of sibling blocks* with
    no wrapping list node, so `groupNodes()` groups consecutive runs into
    real `<ul>`/`<ol>`. Easy thing to get wrong if we ever rewrite this.
  - Span marks are composed into HTML strings and injected with `set:html`,
    so text and href values are explicitly escaped in `renderSpans()`. Marks
    themselves are matched against a known set — no caller string reaches
    output unescaped. Worth preserving if that function is ever edited.
- **`ShadermixEmbed.astro`** — renders live effects in body content using the
  same `sm-*` attribute contract as Webflow, so our own site exercises the
  auto-init path rather than a separate code path.
- **Docs**: `DocsLayout.astro` (sticky grouped sidebar) + `/docs`
  (Introduction, with a live aurora embed), `/docs/installation/astro`,
  `/docs/installation/webflow`, `/docs/installation/vanilla`,
  `/docs/performance`. Real drafted content, not lorem — covers install,
  content layering, View Transitions, the `sm-*` attribute convention,
  Webflow CMS re-init, the full JS lifecycle API, and the performance rules.
  Introduction is served at `/docs` only (not also `/docs/introduction`) to
  avoid duplicate content at two URLs.
- **`/changelog`** — entries newest-first from the content layer.
- **Blog**: `/blog` (list + tag nav), `/blog/[slug]` (article with author
  card, tag pills, related-components cards, live embeds), `/blog/tag/[slug]`
  (only generated for tags that actually have posts), and `/rss.xml` via
  `@astrojs/rss`. One real drafted launch post, "Introducing Shadermix".
- **Slug-link build gate (plan §8.2)** — `lib/validate-content.ts`. A
  component doc whose slug has no matching effect in the registry **fails the
  build** with a message naming the bad slug and listing valid ones; an
  effect with no doc only warns. Kept pure/parameterised so it's unit
  testable. Verified by temporarily inserting a bogus slug and confirming the
  build actually fails — not just by trusting the happy path.
- **Gallery search/filter/sort now actually works** (plan §8.1/§8.4) — these
  controls were decorative placeholders from the last session. Both search
  boxes (main + sidebar) stay in sync, category tabs and the category select
  stay in sync, sort by newest/name, live result-count chip, empty state.
  Filtering sets `hidden` on cards, which makes IntersectionObserver report
  them as not-intersecting, so hidden cards' WebGL previews stop on their own
  — no extra teardown wiring needed. Re-sorting uses `appendChild` to *move*
  existing nodes rather than re-rendering, so preview instances and observer
  registrations survive a sort.

**Dependency added:** `@astrojs/rss` in `apps/site`. Plan §12 says to ask
before adding dependencies, but plan §8.4 names this exact package for the
feed, so I treated it as pre-approved rather than blocking. Also added
`vitest` to `apps/site` devDependencies — not a new tooling choice, it's
already the repo-wide test runner; `apps/site` just had no tests before.

**Test count:** 20 (14 in core, 6 new in site for the slug-link gate).

**Known gaps / still deferred:**
- Playground controls still aren't interactive (plan §8.5) — component pages
  show static default values in the snippet tabs. Needs a small client island.
- Home page is still a placeholder — blocked on the Figma reference (§8.10).
- `siteSettings` still isn't a Studio singleton.
- No OG image generation, JSON-LD, sitemap, or `llms.txt` yet — those are M4
  (plan §8.7), not missed work.
- Blog/docs content is drafted by me and should be reviewed/rewritten by
  Bedant before launch, especially the launch post's framing.

**Next steps:** Bedant to check the new routes, especially gallery filtering
interaction. Then: the remaining 7 effects (M2), or M4 (SEO/AEO + the real
Sanity project + Cloudflare deploy). The npm org `@shadermix` is still
uncreated and blocks any publish.

---

## 2026-11-18 — M3 (partial): Astro components + site foundation

**Status:** Done. Bedant visually confirmed the home placeholder, `/components`
gallery, and `/components/[slug]` detail pages all look good against the
reference.

**Scope decision:** skipped the M2 "remaining 7 effects" work for now (design
thought needed first) and jumped to M3 site foundation, since the gallery/
detail page templates don't actually need all 10 effects to exist — see
Bedant's reasoning in conversation. `@shadermix/astro` components (normally
M2) were pulled forward since M3 needs them.

**Shipped:**
- `design-refs/components-page.png` — Bedant's reactbits.dev screenshot,
  structure reference only for `/components` layout (not branding/colours).
- `@shadermix/astro`: real `Aurora.astro`, `MeshGradient.astro`,
  `GrainGradient.astro` components (CSS-gradient-fallback div + `sm-*`
  attributes + View Transitions via `astro:page-load`/`astro:before-swap`).
  **Architecture change:** `.astro` files can't be bundled by tsup/esbuild (no
  Astro-aware loader) — switched this package to ship raw source
  (`"exports": {".": "./src/index.ts"}`, no build step) instead of a tsup
  dist, which is the standard pattern for Astro component libraries. Verified
  end-to-end by actually rendering `<Aurora />` in apps/site and inspecting
  the build output, not just trusting a clean build.
- Sanity schemas (code only, no live project): `component`, `category`,
  `page` (+ 5 section object types), `post`, `author`, `tag`,
  `changelogEntry`, `docPage`, `siteSettings`, plus `seo`/`previewPreset`/
  `shadermixEmbed` objects. `component.slug` and `shadermixEmbed.effect`
  validate against the real `@shadermix/core` effect registry at Studio
  schema-load time (not hardcoded). Skipped `template` (plan explicitly notes
  it's post-launch/unused in v0.1). Studio builds clean with the real schema.
- Mock content layer (`apps/site/src/lib/components-content.ts`) shaped
  exactly like a future Sanity GROQ result, covering the 3 existing effects —
  swap for real `@sanity/client` calls once the project exists, same shape.
- Site shell: `Layout.astro`, `Header.astro` (nav, GitHub link, CTA),
  `Footer.astro`, refined `tokens.css` with a provisional accent (`#22d3ee`,
  cyan) chosen to be visually distinct from React Bits' purple per plan
  §8.10 — flagged as swappable, no real brand decision made yet.
- `/components` gallery page matching the reference screenshot's structure:
  sticky top bar, left sidebar (category tabs + nav grouped by category),
  3-col card grid, right rail (GitHub promo + empty showcase placeholder).
  Implements the real plan §8.6 perf rule: gallery card previews are
  deliberately **not** wired through the `sm-effect` auto-init system (that
  would make every card WebGL-live on page load) — a page-local script
  creates/destroys effects directly via `createAurora()` etc., gated on
  IntersectionObserver + hover/focus (desktop) or just in-view capped at 4
  concurrent (mobile).
- `/components/[slug]` detail page: live always-on preview via the real Astro
  component, props table generated from the effect's schema (not hand-typed),
  4 snippet tabs (Astro/Webflow/Vanilla/Source) via a CSS-only radio-button
  tab pattern (no JS needed), Shiki syntax highlighting via Astro's built-in
  `astro:components` `<Code>` (glsl lang works out of the box). The Source
  tab reads the *actual* shader + factory files from `packages/core` at build
  time via Node `fs` — real source, not a placeholder.

**Bugs found and fixed while building this (worth remembering):**
1. `auto.ts`'s `init()` called `factory(el)` with no options at all — every
   `sm-*` attribute (`sm-colors`, `sm-speed`, etc.) was being silently
   ignored at runtime; every attribute-driven effect just used schema
   defaults regardless of what was set on the element. Root cause: the
   registry only stored the factory function, not its schema, so there was
   no way to parse attributes with the right types. Fixed by having
   `registerEffect(slug, factory, schema)` store both, and `auto.ts` calls
   `parseAttributes(el, registration.schema)` before invoking the factory.
2. `destroy()` was a no-op stub — View Transitions cleanup
   (`astro:before-swap`) wouldn't have actually torn down WebGL contexts,
   leaking them across client-side navigations. Fixed by tracking created
   instances in a `WeakMap<Element, EffectInstance>` in `auto.ts` and calling
   `.destroy()` on them for real.
   Found both of these by tracing through how the Astro components would
   *actually* use the attribute pipeline before writing them, not after.

**Known gaps / explicitly deferred (not bugs, just scope cuts for today):**
- Playground controls aren't live/interactive yet — snippet tabs show static
  default values. Interactive controls (plan §8.5) need a small client
  island; deferred.
- Header's search input, category/sort dropdowns, and sidebar filter input
  are visual only (not wired to any filtering logic yet).
- `siteSettings` isn't enforced as a Studio singleton (no custom desk
  structure yet).
- Home page content is a placeholder — still blocked on the Figma reference
  (plan §8.10) that was never connected (Figma MCP wasn't set up).
- No blog pages, no `/docs` content pages yet (routes referenced in nav will
  404 until built).

**Next steps:** Bedant to visually check `/`, `/components`, and
`/components/aurora|mesh-gradient|grain-gradient` at localhost:4321. After
that: either the remaining M2 effects (now that there's a real session to
think through their design) or continuing M3 (docs pages, blog, Sanity
project creation + swapping the mock content layer for real data).

---

## 2026-11-18 — M1 runtime + first 3 effects

**Status:** M1 done. Bedant visually confirmed aurora, mesh-gradient, and
grain-gradient render correctly and animate smoothly via the playground page.

**Shipped:**
- `packages/core/src/runtime/`: `gl.ts` (WebGL2→1 context, the exact attributes
  from plan §5.2), `program.ts` (shader compile/link + shared fullscreen-quad
  vertex shader `fullscreen.vert.glsl`), `scheduler.ts` (single shared rAF loop
  for every effect on a page), `color.ts` (hex/rgb()/hsl() → sRGB-to-linear
  vec3, per plan §5.2), `schema.ts` (the option-schema system from §5.1 —
  types, `defaultsFromSchema`, `parseAttributes` for `sm-*` attributes,
  `normalizeOptions` for the JS API).
- `create-shader-effect.ts`: the generic engine every effect wraps — canvas-or-
  container resolution, ResizeObserver + DPR cap at 2, IntersectionObserver
  pause, `visibilitychange` pause, `prefers-reduced-motion` → single static
  frame (overridable via `respectReducedMotion: false`), `webglcontextlost`/
  `restored` handling with CSS-gradient fallback, mouse uniform, >8-context
  dev warning, full `update/play/pause/destroy` lifecycle.
- Three effects, each with an original fragment shader (header-commented per
  plan §12), `meta.ts` schema, and a `createX()` factory that self-registers
  via `registerEffect()`: **aurora** (3-colour flowing bands), **mesh-gradient**
  (4-point inverse-distance colour mesh with domain-warp distortion + grain),
  **grain-gradient** (angled 3-colour gradient + film grain).
- Per-effect npm entry points (`@shadermix/core/aurora` etc.) plus
  `@shadermix/core/effects` (all three, used by the Webflow bundle) — new tsup
  entries, package.json `exports`, `.glsl` → raw-text loader for both tsup
  (esbuild loader) and Vitest (custom plugin).
- Vitest unit tests for `color.ts` (hex/rgb/hsl parsing, sRGB→linear) and
  `schema.ts` (defaults, attribute parsing, enum fallback, options merging) —
  14 tests, all passing. Needed `happy-dom` as a test-only dependency for DOM
  APIs (`document.createElement`) in the schema tests.
- `apps/playground-webflow/index.html` now has a section per effect with real
  `sm-*` attributes.

**Bugs found and fixed while building this (worth remembering):**
1. `process.env.NODE_ENV` in `program.ts`'s error-logging branch — doesn't
   exist in a browser with no bundler define; would have thrown at runtime on
   any shader compile failure. Removed the guard, just always `console.warn`.
2. Aurora's fragment shader has variable alpha (glow-based), but the GL
   context uses `premultipliedAlpha: true` (plan §5.2) — had to premultiply
   `color * alpha` before output or edges would composite wrong. The two
   opaque effects (mesh-gradient, grain-gradient) always output alpha 1, so
   they're unaffected, but this is worth checking on every future effect with
   non-opaque output.
3. **The big one:** `@shadermix/core`'s fine-grained `sideEffects` array
   (listing `./dist/aurora.js`, `./dist/effects.js`, etc.) looked right but
   was silently broken — tsup's code-splitting moves the actual
   `registerEffect()` calls into shared chunk files with non-deterministic
   hashed names (`chunk-XXXX.js`), which can never be listed in package.json
   ahead of time. Downstream, `@shadermix/webflow`'s `import
   "@shadermix/core/effects"` (a bare side-effect import) got tree-shaken
   down to nothing — the built CDN bundle shipped with zero shader code, only
   the empty registry. Caught by actually `cat`-ing the built bundle rather
   than trusting the size number. Fixed by setting `"sideEffects": true`
   (whole-package, no array) — correctness over marginal tree-shaking gains.
   Re-verified: the Webflow bundle now contains all three effects at 4.34 KB
   brotli (budget 25 KB); re-ran lint/typecheck/test/build/size clean after.
4. Per-effect size-limit budgets: plan says "each effect ≤2KB gzip", but
   `size-limit` measures each `@shadermix/core/<slug>` subpath import in
   total isolation, which necessarily bundles the full shared runtime
   (~2.9 KB) with whichever effect is measured — there's no way to express
   "runtime amortized across effects" in a single-entry budget. Measured
   real sizes are ~3.1–3.4 KB brotli per effect; bumped the per-effect budget
   to 4 KB to match reality with headroom, documented here rather than
   silently padding the number.

**Needs visual confirmation (I can't render WebGL myself):** a static file
server is running on port 4322 serving the repo root — open
`http://localhost:4322/apps/playground-webflow/index.html` to see all three
effects live. Please check they look reasonable, animate smoothly, and that
resizing the window / switching tabs doesn't break anything.

**Next steps:** once confirmed, M2 — remaining 7 effects (`silk`, `plasma`,
`dot-grid`, `noise-waves`, `liquid-chrome`, `split-reveal`, `gradient-text`),
`@shadermix/astro` components with View Transitions handling, finish out
`@shadermix/webflow`, alpha-publish `0.1.0-alpha.x` to npm (blocked on the
`@shadermix` npm org existing — still an open M0 "Me" task).

---

## 2026-11-18 — M0 scaffold

**Status:** M0 done. Monorepo builds, tests, lints, and the site runs locally.

**Shipped:**
- pnpm workspace (`apps/*`, `packages/*`) with TS strict, tsup, ESLint 9 (flat
  config) + Prettier, Vitest, Changesets, size-limit — per plan §4.
- `packages/core` (`@shadermix/core`): effect registry (`effects/registry.ts`),
  attribute auto-init (`auto.ts`) with `window.Shadermix.init/destroy`, one
  Vitest unit test. No runtime/effects yet — that's M1.
- `packages/astro` (`@shadermix/astro`) and `packages/webflow`
  (`@shadermix/webflow`) scaffolded and building; webflow package re-exports
  `@shadermix/core/auto` as an IIFE (`dist/shadermix.min.js`).
- `apps/site`: Astro 6 static hello-world + dark-first design tokens stub
  (plan §8.10). Verified with `pnpm dev` — serves 200 with the right title.
- `apps/studio`: Sanity Studio shell (`sanity.config.ts`, empty schema array)
  reading `SANITY_STUDIO_PROJECT_ID`/`DATASET` from env, placeholder fallback
  since no real Sanity project exists yet. Builds successfully offline.
- `apps/playground-webflow`: static HTML mimicking a Webflow export, loads the
  built CDN bundle via relative path.
- `.github/workflows/ci.yml`: install → lint → typecheck → test → build → size.
- LICENSE (MIT), CONTRIBUTING.md, CREDITS.md, README.md, `.gitignore`.
- pnpm installed locally via a user-owned npm prefix (no sudo); added to
  `~/.zshrc` PATH.

**Decisions made:**
- pnpm 12.21.0, Node >=20, TypeScript strict (`noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes` on).
- `@shadermix/core`'s `package.json` marks only `dist/auto.js` as having side
  effects (not the whole package) — a blanket `sideEffects: false` let esbuild
  tree-shake away `auto.ts`'s DOM listener entirely when bundled into the
  Webflow IIFE, which silently shipped an empty bundle. Worth remembering when
  adding more side-effecting entry points later.
- tsup's default iife output suffix is `.global.js`; overrode `outExtension`
  in `packages/webflow/tsup.config.ts` to get the exact `shadermix.min.js`
  filename the plan's CDN docs (§7.1) depend on.
- Package-level `vitest run --passWithNoTests`, since astro/webflow packages
  have no tests yet (effects land in M1) and a bare `vitest run` exits 1 on
  zero test files.

**Open questions (plan §13):** still unresolved — Cloudflare Workers vs Pages,
Tailwind vs plain CSS, playground island choice, `@shadermix` npm scope
availability, GitHub org vs personal, exact launch date. None blocked M0;
revisit before M2 (npm scope — needed to publish) and M3/M4 (styling, hosting).

**Next steps:** M1 — build the real WebGL runtime (`packages/core/src/runtime/`)
and the first three effects (`aurora`, `mesh-gradient`, `grain-gradient`) per
plan §5.2–§5.3 and §10 M1. Bedant: still need to do the M0 manual steps
(domain, npm org, GitHub repo, Sanity project, Cloudflare account) whenever
ready — nothing in M1 is blocked on them.

---

## 2026-11-18 — Kickoff

**Status:** Pre-M0. Nothing built yet.

**Shipped:**
- `SHADERMIX_PLAN.md` written (master spec, milestones, scope for v0.1).
- Repo initialized locally (`git init`); `CLAUDE.md` + this log added.

**Decisions made:** none yet.

**Open questions (plan §13, unresolved):**
1. Cloudflare Workers vs Pages for the site (plan defaults to Workers).
2. Site styling: plain CSS tokens vs Tailwind v4 — deferred until design reference arrives.
3. Playground island: vanilla TS vs Preact (plan defaults to vanilla TS).
4. Is the npm scope `@shadermix` available? Fallback: unscoped `shadermix-core` etc.
5. GitHub org `shadermix` or personal account repo (plan defaults to org).
6. Launch date: Sun 22 Nov (6-effect cut) vs Sun 29 Nov (full v0.1 scope).

**Next steps:** M0 — Bedant to buy/confirm domain, create npm org, GitHub repo, Sanity
project, Cloudflare account. Claude Code to scaffold the pnpm monorepo per plan §4 once
those decisions land (or with defaults, if Bedant says to proceed without waiting).
