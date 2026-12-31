import { useSyncExternalStore } from 'react';
import { quotes, type Quote } from '../data/quotes';

/**
 * Which فوائد this visitor has seen, kept only in their own browser (localStorage).
 * None comes back before all have been seen; then a new round starts.
 * Benefits added to quotes.ts later simply count as unseen: the history stays.
 */
const KEY = 'quotesSeen';
/** At the start of a new round, the last ones of the old round wait a little longer. */
const REST = 20;

/** The id comes from the bare letters, so adding, moving or re-vowelling passages does not lose the history. */
function idOf(q: Quote): string {
  const letters = q.text.normalize('NFC').replace(/[أإآ]/g, 'ا').replace(/[^\u0621-\u063A\u0641-\u064A]/g, '');
  let h = 0x811c9dc5;
  for (let k = 0; k < letters.length; k++) h = Math.imul(h ^ letters.charCodeAt(k), 0x01000193);
  return (h >>> 0).toString(36);
}
export const quoteIds = quotes.map(idOf);
const indexById = new Map(quoteIds.map((id, i) => [id, i]));

/** seen: this round, in the order shown. rest: the end of the previous round. */
interface Store { seen: string[]; rest: string[] }
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

let store: Store = { seen: [], rest: [] };
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const v = JSON.parse(raw); store = { seen: strings(v?.seen), rest: strings(v?.rest) }; }
  } catch { /* storage blocked or damaged: keep what we have in memory */ }
}
load();

const subs = new Set<() => void>();
function save(next: Store) {
  store = next;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: keep it for this visit */ }
  subs.forEach((f) => f());
}
window.addEventListener('storage', (e) => { if (e.key === KEY) { load(); subs.forEach((f) => f()); } });

/** Picks an unseen passage and records it: last in the round, or just before `before`. */
function take(prefer?: (q: Quote) => boolean, before?: string): string {
  load(); // another tab may have moved on
  let { seen, rest } = store;
  let pool = quoteIds.filter((id) => !seen.includes(id));
  if (!pool.length) {
    rest = seen.slice(-REST);
    seen = before ? [before] : [];
    pool = quoteIds.filter((id) => id !== before);
  }
  const rested = pool.filter((id) => !rest.includes(id));
  if (rested.length) pool = rested;
  if (prefer) {
    const liked = pool.filter((id) => prefer(quotes[indexById.get(id)!]));
    if (liked.length) pool = liked;
  }
  const id = pool[Math.floor(Math.random() * pool.length)];
  const at = before ? seen.indexOf(before) : -1;
  save({ seen: at < 0 ? [...seen, id] : [...seen.slice(0, at), id, ...seen.slice(at)], rest });
  return id;
}

let first = '';
/** The passage this page load opens on. */
export const firstQuote = () => (first ||= take());
export const newQuote = () => take();
/** For the welcome box: placed before the opening passage, because the visitor reads it first. */
export const welcomeQuote = (prefer: (q: Quote) => boolean) => quotes[indexById.get(take(prefer, firstQuote()))!];

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** Ids seen in this round, oldest first (passages since removed from the site are left out). */
export function useSeen(): string[] {
  const s = useSyncExternalStore(subscribe, () => store);
  return s.seen.filter((id) => indexById.has(id));
}
