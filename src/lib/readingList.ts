import { useSyncExternalStore } from 'react';
import { libraryTitles, type FeaturedBook, type LibraryTitle } from '../data/books';

/**
 * «قائمتي»: books the visitor marked, kept only in their own browser (localStorage).
 * No account, nothing is sent anywhere.
 */
export type ListStatus = 'later' | 'read';
export const STATUS_TEXT: Record<ListStatus, string> = { later: 'أقرؤه لاحقاً', read: 'قرأته' };

const KEY = 'readingList';
type Store = Record<string, ListStatus>;

function load(): Store {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch { return {}; }
}

let store: Store = typeof window !== 'undefined' ? load() : {};
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function save(next: Store) {
  store = next;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: keep it for this visit */ }
  emit();
}

if (typeof window !== 'undefined') {
  // another tab changed the list
  window.addEventListener('storage', (e) => { if (e.key === KEY) { store = load(); emit(); } });
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function useReadingList(): Store {
  return useSyncExternalStore(subscribe, () => store, () => store);
}

/** Same status again removes it (the buttons work as toggles). */
export function toggleStatus(key: string, status: ListStatus) {
  const next = { ...store };
  if (next[key] === status) delete next[key]; else next[key] = status;
  save(next);
}

/**
 * One key per book, the same from the shelf and the full list:
 * the full-list slug when the book is in the list, otherwise the featured id.
 */
export function listKey(b: FeaturedBook | LibraryTitle): string {
  if (!('id' in b)) return b.slug;
  const t = libraryTitles.find((x) => x.title === b.title || (!!x.noorUrl && x.noorUrl === b.downloadUrl));
  return t ? t.slug : b.id;
}
