import { scrollToTarget } from './scroll';

/**
 * The phone's back button closes what is open before it leaves the site:
 * popup -> search -> back to the top of the page -> leave.
 * Books and readers have their own history step already (bookLink.ts), so the browser closes those by itself.
 * For the rest: CloseWatcher where the browser has it (Chrome on Android), otherwise one extra history step.
 */
export const CLOSE_SEARCH = 'close-search';
const FAR = 200;

interface Watcher { onclose: (() => void) | null; destroy: () => void }

export function initBackButton(): () => void {
  if (!window.matchMedia('(pointer: coarse)').matches) return () => {};
  const CW = (window as unknown as { CloseWatcher?: new () => Watcher }).CloseWatcher;
  let watcher: Watcher | null = null;
  let armed = !!window.history.state?.guard; // our extra history step is somewhere under the current one
  let goingTop = false;
  // without this the browser jumps to where the page was when our extra step was added
  if (!CW) window.history.scrollRestoration = 'manual';

  const popup = () => !!document.querySelector('[role="dialog"]');
  const ownStep = () => { const s = window.history.state; return !!(s?.pushed || s?.reader || s?.page); };
  const searching = () => {
    const i = document.querySelector<HTMLInputElement>('#search input');
    return !!i && (!!i.value || document.activeElement === i || !!i.closest('[data-search-full]'));
  };
  const needed = () => popup() || searching() || (window.scrollY > FAR && !goingTop);

  /** One back press. */
  const back = () => {
    // sent from <body>, not window, so the popup on top (listening first) can keep it from the one under it
    if (popup()) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    else if (searching()) window.dispatchEvent(new Event(CLOSE_SEARCH));
    else if (window.scrollY > FAR) { goingTop = true; scrollToTarget(0); }
    setTimeout(sync, 80);
  };

  const sync = () => {
    if (window.scrollY <= FAR) goingTop = false;
    const want = needed() && !ownStep();
    if (CW) {
      if (want && !watcher) {
        watcher = new CW();
        watcher.onclose = () => { watcher = null; back(); };
      } else if (!want && watcher) { watcher.onclose = null; watcher.destroy(); watcher = null; }
    } else if (want && !armed) {
      armed = true;
      window.history.pushState({ ...window.history.state, guard: true }, '', window.location.href);
    }
  };
  const later = () => setTimeout(sync, 0);
  const onPop = () => {
    const s = window.history.state;
    if (s?.guard) armed = true;
    else if (armed && !s?.pushed) { armed = false; back(); }
    later();
  };
  const touch = () => { goingTop = false; };

  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('popstate', onPop);
  document.addEventListener('touchstart', touch, { passive: true });
  for (const e of ['input', 'click', 'focusin', 'focusout']) document.addEventListener(e, later);
  const mo = new MutationObserver(later); // popups are added to <body>
  mo.observe(document.body, { childList: true });
  sync();
  return () => {
    window.removeEventListener('scroll', sync);
    window.removeEventListener('popstate', onPop);
    document.removeEventListener('touchstart', touch);
    for (const e of ['input', 'click', 'focusin', 'focusout']) document.removeEventListener(e, later);
    mo.disconnect();
    if (watcher) { watcher.onclose = null; watcher.destroy(); }
  };
}
