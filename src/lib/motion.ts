/** Reduced motion = OS setting, or `?motion=reduce` in the URL (QA override). */
export function forcedReduce(): boolean {
  try { return new URLSearchParams(location.search).get('motion') === 'reduce'; } catch { return false; }
}
export function prefersReducedMotion(): boolean {
  return forcedReduce() || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
/** `?webgl=0` forces the no-WebGL fallback (QA override). */
export const forcedNoWebGL = (): boolean => {
  try { return new URLSearchParams(location.search).get('webgl') === '0'; } catch { return false; }
};
if (typeof document !== 'undefined' && forcedReduce()) document.documentElement.classList.add('reduce-motion');
