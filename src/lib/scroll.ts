import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  // Phones and tablets keep the browser's own scrolling: Lenis does not smooth touch anyway, and its blocking
  // touch listeners made the phone wait for the page before every scroll (felt as stops between sections).
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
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

/** The header's search icon: go to the search box and open the keyboard. */
export const OPEN_SEARCH = 'open-search';

/** Freeze the page behind a popup. Counted, so nested popups unlock correctly. */
let locks = 0;
// phones (no Lenis there): a finger on the dimmed page must not move it; scrolling inside the popup still works
const holdTouch = (e: TouchEvent) => {
  if (!(e.target instanceof Element) || !e.target.closest('[data-lenis-prevent]')) e.preventDefault();
};
export function lockScroll() {
  if (locks++ > 0) return;
  lenis?.stop();
  const html = document.documentElement;
  html.style.overflow = 'hidden';
  html.style.overscrollBehavior = 'none';
  if (!lenis) document.addEventListener('touchmove', holdTouch, { passive: false });
}
export function unlockScroll() {
  if (locks === 0 || --locks > 0) return;
  const html = document.documentElement;
  html.style.overflow = '';
  html.style.overscrollBehavior = '';
  document.removeEventListener('touchmove', holdTouch);
  lenis?.start();
}

export { gsap, ScrollTrigger };
