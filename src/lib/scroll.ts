import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({ duration: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; };
}

export function scrollToTarget(target: string | HTMLElement | number, immediate = false) {
  if (lenis) { lenis.scrollTo(target, { immediate, offset: 0 }); return; }
  const reduce = prefersReducedMotion();
  const behavior: ScrollBehavior = immediate || reduce ? 'auto' : 'smooth';
  if (typeof target === 'number') window.scrollTo({ top: target, behavior });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior, block: 'start' });
  }
}

/** Freeze the page behind a popup. Counted, so nested popups unlock correctly. */
let locks = 0;
export function lockScroll() {
  if (locks++ > 0) return;
  lenis?.stop();
  const html = document.documentElement;
  html.style.overflow = 'hidden';
  html.style.overscrollBehavior = 'none';
}
export function unlockScroll() {
  if (locks === 0 || --locks > 0) return;
  const html = document.documentElement;
  html.style.overflow = '';
  html.style.overscrollBehavior = '';
  lenis?.start();
}

export { gsap, ScrollTrigger };
