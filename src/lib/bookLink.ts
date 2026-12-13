import { useEffect, useRef } from 'react';

/**
 * A link for every book: the open popup is kept in the address as #book=<key>.
 * - Opening a book adds a history entry, so the phone's back button closes the popup.
 * - Visiting a #book= link opens that book directly.
 * Keys: featured books use their id (e.g. "firar"); full-list books use their Noor slug.
 */
const PREFIX = '#book=';

export function readBookKey(): string | null {
  const h = window.location.hash;
  if (!h.startsWith(PREFIX)) return null;
  try { return decodeURIComponent(h.slice(PREFIX.length)); } catch { return null; }
}

const pathFor = (key: string) => window.location.pathname + window.location.search + PREFIX + encodeURIComponent(key);
const plainPath = () => window.location.pathname + window.location.search;

/** Full shareable address of a book. */
export const bookUrl = (key: string) => window.location.origin + pathFor(key);

/** A book was opened from the page: new history entry. */
export function pushBook(key: string) {
  if (readBookKey() === key) return;
  window.history.pushState({ book: key, pushed: true }, '', pathFor(key));
}

/** Next / previous inside the popup: same history entry, new address. */
export function replaceBook(key: string) {
  window.history.replaceState({ book: key, pushed: !!window.history.state?.pushed }, '', pathFor(key));
}

/** The popup was closed from the page (✕, Esc, outside click). */
export function closeBook() {
  if (!readBookKey()) return;
  if (window.history.state?.pushed) window.history.back(); // the back step closes it the same way the phone button does
  else window.history.replaceState(null, '', plainPath()); // opened from a shared link: just drop the #book= part
}

/**
 * Keep one section's popup in step with the address.
 * find: the section's own book for a key (null when the key belongs to another section or none is set).
 */
export function useBookRoute<T>(find: (key: string) => T | null, show: (book: T | null) => void) {
  const ref = useRef({ find, show });
  ref.current = { find, show };
  useEffect(() => {
    const apply = () => {
      const key = readBookKey();
      ref.current.show(key ? ref.current.find(key) : null);
    };
    apply(); // a shared link opens its book on load
    window.addEventListener('popstate', apply);
    window.addEventListener('hashchange', apply);
    return () => { window.removeEventListener('popstate', apply); window.removeEventListener('hashchange', apply); };
  }, []);
}

/** Ask the full list to open one of its books with the "open book" animation, starting from an element on the page. */
export const OPEN_BOOK = 'open-book';
export interface OpenBookDetail { slug: string; rect: DOMRect }
/** Where the animated book starts: the element itself when it is a cover, else a small book centred on it. */
export function bookRect(el: Element): DOMRect {
  const r = el.getBoundingClientRect();
  if (r.height >= r.width * 1.1 && r.width >= 40) return r;
  const w = 60, h = 80;
  return new DOMRect(r.left + r.width / 2 - w / 2, r.top + r.height / 2 - h / 2, w, h);
}
export function openBookFrom(slug: string, el: Element) {
  window.dispatchEvent(new CustomEvent<OpenBookDetail>(OPEN_BOOK, { detail: { slug, rect: bookRect(el) } }));
}
