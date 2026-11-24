/**
 * Home page motion: the hero intro timeline and the scroll reveals below it.
 *
 * Timing, eases and overlaps follow Bedant's reference (factore.com's GSAP
 * setup), mapped onto our hero. Elements that don't exist here (bracket lines,
 * image marquee) hand their role to the closest thing we have. See ROLE notes.
 *
 * Content is never hidden without JS: an inline script in the page <head> adds
 * `sm-intro` to <html> (skipped for reduced motion, removed by a failsafe), and
 * scroll reveals only hide elements once this module is running.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { initSmoothScroll } from "./smooth-scroll";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Ease roles, as the reference uses them:
 * - draw:   snaps out fast, then a long settle. Headline chars, the headline's
 *           width reveal, line/box "draw" beats, single large blocks on scroll.
 * - travel: slow start and slow stop, like a heavy slab. Only for a big layout
 *           move (the reference's bottom-wrap drop; our hero window opening).
 * - enter:  softer than expo but still decisive. Secondary copy, buttons, cards.
 * - fade:   pure opacity fades and slow scale settles. The reference writes
 *           "ease" / "ease.out", which aren't GSAP names; GSAP falls back to its
 *           default quad.out (= power1.out), so that is what the site shows.
 * - pop:    things that scale up into place (callouts, the final CTA).
 * - focus:  blur → sharp on the headline. Not in the reference; gentler than
 *           expo so the text visibly resolves instead of snapping sharp.
 */
const EASE = {
  focus: "power2.out",
  draw: "expo.out",
  travel: "power4.inOut",
  enter: "power3.out",
  fade: "power1.out",
  pop: "power4.out",
} as const;

const DESKTOP = "(min-width: 961px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const INTRO_CLASS = "sm-intro";

/** Big blocks travel 40% of their height (reference), capped so tall cards don't sweep. */
const MAX_TRAVEL = 120;

/** performance.now() before which scroll reveals wait, so they don't fight the intro. */
let revealFrom = 0;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const one = (selector: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(selector);
const all = (selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>(selector),
];
const travel = (_: number, el: HTMLElement) => Math.min(el.offsetHeight * 0.4, MAX_TRAVEL);

/** Positions (seconds) for each beat of the intro. Mobile compresses, like the reference. */
const BEATS = {
  desktop: {
    kicker: 0, // ROLE bracket-line-h: first "draw" beat
    index: 0.2, // second bracket, 0.2 stagger
    open: 0.4, // ROLE hero_btm-wrap: the big power4.inOut move
    words: 0.95, // ROLE heading chars (now words, left to right)
    chrome: 1, // ROLE .menu fade
    panel: 1.2, // ROLE img-wrap fade
    lede: 1.4,
    dots: 1.5, // ROLE bracket-line-v: small horizontal lines
    ctas: 1.75,
    chip: 1.9,
    reveal: 1.6, // scroll reveals may start
  },
  mobile: {
    kicker: 0,
    index: 0.2,
    fxFade: 0.01,
    fxScale: 0,
    words: 0.6,
    lede: 0.6,
    ctas: 0.8,
    chip: 0.9,
    dots: 0.8,
    chrome: 1,
    panel: 1, // ROLE h-intro_section: next block rises in
    reveal: 1,
  },
} as const;

/** Builds and plays the hero intro. Returns when scroll reveals may start (seconds). */
function heroIntro(desktop: boolean): number {
  const root = document.documentElement;
  const hero = one("[data-hero]");
  // The failsafe already revealed the page (slow load) — don't hide it again.
  if (!hero || !root.classList.contains(INTRO_CLASS)) {
    root.classList.remove(INTRO_CLASS);
    return 0;
  }

  const fx = one(".hero__fx", hero);
  const title = one(".hero__title", hero);
  const lede = one(".hero__lede", hero);
  const kicker = one(".hero__kicker", hero);
  const index = one(".hero__index", hero);
  const ctas = all(".hero__ctas .sm-cta", hero);
  const chip = one(".hero__chip", hero);
  const panel = one(".hero-ind", hero);
  const dots = all(".hero-ind__dot", hero);
  const chrome = [one(".nav"), one(".announce-row")].filter((el): el is HTMLElement => !!el);

  const titleSplit = title ? SplitText.create(title, { type: "words" }) : null;
  const ledeSplit = lede ? SplitText.create(lede, { type: "lines" }) : null;

  const tl = gsap.timeline({
    onStart: () => root.classList.remove(INTRO_CLASS),
    onComplete: () => {
      // Hand the DOM back: original text nodes, no leftover clip or transforms.
      titleSplit?.revert();
      ledeSplit?.revert();
      if (fx) gsap.set(fx, { clearProps: "clipPath,transform,opacity" });
    },
  });

  const b = desktop ? BEATS.desktop : BEATS.mobile;

  // Structure first: the boxed kicker and index tag "draw" in (scaleY + rise).
  if (kicker) {
    tl.from(kicker, { scaleY: 0, y: 80, duration: 0.8, ease: EASE.draw }, b.kicker);
  }
  if (index) tl.from(index, { scaleY: 0, duration: 0.8, ease: EASE.draw }, b.index);

  // The shader backdrop.
  if (fx) {
    if (desktop) {
      // Window opens from a hairline to full height; the effect settles from 1.2×.
      tl.fromTo(
        fx,
        { clipPath: "inset(50% 0% 50% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: EASE.travel },
        BEATS.desktop.open,
      ).from(fx, { scale: 1.2, duration: 1.6, ease: EASE.fade }, BEATS.desktop.open);
    } else {
      tl.from(fx, { opacity: 0, duration: 0.6, ease: EASE.fade }, BEATS.mobile.fxFade).from(
        fx,
        { scale: 1.2, duration: 1.6, ease: EASE.fade },
        BEATS.mobile.fxScale,
      );
    }
  }

  // Headline: words rise in reading order and come into focus. Rise + fade keep
  // the reference's expo.out snap; the blur clears on a softer curve so the soft
  // focus lingers a moment after each word has landed.
  if (titleSplit) {
    const words = titleSplit.words;
    tl.from(
      words,
      { opacity: 0, y: 25, duration: 1, stagger: 0.08, ease: EASE.draw },
      b.words,
    ).from(words, { filter: "blur(12px)", duration: 1, stagger: 0.08, ease: EASE.focus }, b.words);
  }

  if (chrome.length) tl.from(chrome, { opacity: 0, duration: 0.4, ease: EASE.fade }, b.chrome);

  if (ledeSplit) {
    tl.from(
      ledeSplit.lines,
      { opacity: 0, y: 20, duration: 0.8, stagger: 0.05, ease: EASE.enter },
      b.lede,
    );
  }

  if (ctas.length) {
    tl.from(ctas, { opacity: 0, y: 20, duration: 0.8, stagger: 0.08, ease: EASE.enter }, b.ctas);
  }
  if (chip) tl.from(chip, { opacity: 0, y: 20, duration: 0.8, ease: EASE.enter }, b.chip);

  if (panel) {
    if (desktop) {
      tl.from(panel, { opacity: 0, duration: 0.8, ease: EASE.fade }, BEATS.desktop.panel);
    } else {
      tl.from(panel, { opacity: 0, y: 80, duration: 0.8, ease: EASE.enter }, BEATS.mobile.panel);
    }
  }
  if (dots.length) {
    tl.from(
      dots,
      { scaleX: 0, transformOrigin: "left center", duration: 0.3, stagger: 0.05, ease: EASE.fade },
      b.dots,
    );
  }

  return b.reveal;
}

type Role = "head" | "card" | "slide" | "block" | "pop";

/** Each scroll role is one of the reference's ScrollTrigger recipes. */
function roleTween(tl: gsap.core.Timeline, items: HTMLElement[], role: Role): void {
  switch (role) {
    case "head": // ROLE approach_graph, staggered like the cards
    case "block": // ROLE approach_graph (single large element)
      tl.from(items, {
        opacity: 0,
        y: travel,
        duration: 0.8,
        ease: EASE.draw,
        stagger: role === "head" ? 0.08 : 0,
      });
      break;
    case "card": // ROLE figure-card
      tl.from(items, { opacity: 0, y: travel, duration: 0.8, ease: EASE.enter, stagger: 0.08 });
      break;
    case "slide": // ROLE partners / portfolio / testimonial thumbs
      tl.from(items, { opacity: 0, xPercent: 80, duration: 0.8, ease: EASE.enter, stagger: 0.1 });
      break;
    case "pop": // ROLE connect_callout
      tl.from(items, { opacity: 0, scale: 0.6, duration: 0.8, ease: EASE.pop, stagger: 0.05 });
      break;
  }
}

/** Plays once when `trigger` crosses `start`; waits for the intro if it's still running. */
function reveal(trigger: HTMLElement | null, items: HTMLElement[], role: Role, start = "top 80%") {
  if (!trigger || items.length === 0) return;
  const tl = gsap.timeline({ paused: true });
  roleTween(tl, items, role);
  ScrollTrigger.create({
    trigger,
    start,
    once: true,
    onEnter: () => {
      const delay = Math.max(0, (revealFrom - performance.now()) / 1000);
      if (delay > 0) gsap.delayedCall(delay, () => void tl.play());
      else tl.play();
    },
  });
}

function scrollReveals(desktop: boolean): void {
  // Section heads: eyebrow, heading, intro row (and the FAQ's left column).
  for (const section of all(".sm-section")) {
    const head = all(
      ".sm-eyebrow, .sm-eyebrow + div, .sm-section-intro, .faq__lede, .faq__ask",
      section,
    );
    reveal(head[0] ?? null, head, "head", "top 90%");
  }

  const slide: Role = desktop ? "slide" : "card";
  const groups: [string, string, Role, string?][] = [
    [".works__grid", ".works__label, .works__item", "card"],
    [".windows", ".window", "card"],
    // Why cards: icon, title and text slide in from the right inside each card.
    [".sm-features", ".sm-glyph, .sm-feature__title, .sm-feature__text", "slide"],
    [".stats", ".sm-stat", "card"],
    [".tbox__tabs", ".tcard", slide, "top 85%"],
    [".tbox", ".sm-quote:not([hidden])", "block", "top 60%"],
    [".sm-pricing", ".sm-plan", "card"],
    [".sponsors--two", ".sponsor", slide],
    [".sponsors--three", ".sponsor", slide],
    [".faq__list", ".faq__item", "card"],
    [".final__content", ".final__title, .final__ctas", "pop"],
  ];
  for (const [trigger, items, role, start] of groups) {
    const el = one(trigger);
    if (el) reveal(el, all(items, el), role, start);
  }
}

export async function initHomeMotion(): Promise<void> {
  const root = document.documentElement;
  if (window.matchMedia(REDUCED).matches) {
    root.classList.remove(INTRO_CLASS);
    return;
  }
  initSmoothScroll();

  // Line splitting depends on final font metrics; don't wait forever for them.
  await Promise.race([document.fonts.ready, wait(1200)]);

  const desktop = window.matchMedia(DESKTOP).matches;
  const revealAt = heroIntro(desktop);
  revealFrom = performance.now() + revealAt * 1000;
  scrollReveals(desktop);
}
