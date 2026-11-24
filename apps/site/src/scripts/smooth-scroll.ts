/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger reveals read
 * the same smoothed position Lenis paints (one rAF loop, no drift between them).
 * Touch devices keep native scrolling (Lenis default), and reduced motion skips
 * Lenis entirely.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

export function initSmoothScroll(): Lenis | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  // In-page links land below the sticky nav, matching html's scroll-padding-top.
  const navHeight = document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0;
  const lenis = new Lenis({ anchors: { offset: -(navHeight + 24) } });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  // Lenis owns frame timing; GSAP's lag smoothing would make the two disagree after a stall.
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
