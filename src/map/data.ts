import { categories, libraryTitles, type LibraryTitle } from '../data/books';
import { normalizeArabic } from '../lib/arabic';

export type Mention = [book: number, pages: number[]];
interface RawPerson { id: string; n: string; l: string; d: number | null; m: Mention[]; c?: 1 }
interface RawSource { id: string; n: string; a: string; m: Mention[] }
export interface Evidence { id: string; t: string; p: number; pp: number; q: string }
export interface Relation { a: string; b: string; t: string; e: string[] }
export interface Chain { id: string; n: string; s: string[]; ev: string[]; g: string }
interface Raw {
  books: { k: string; n: number }[];
  persons: RawPerson[];
  src: RawSource[];
  rel: Relation[];
  ev: Record<string, Omit<Evidence, 'id'>>;
  chains: Chain[];
}

export type Kind = 'nabi' | 'self' | 'person' | 'src' | 'book';
export interface Item {
  id: string;
  kind: Kind;
  name: string;
  /** 1 (companions) … 7 (our time); persons only */
  layer: number;
  death: number | null;
  /** source book: its author's id */
  author?: string;
  mentions: Mention[];
  pages: number;
  /** only named inside a printed chain; not counted in the books */
  chainOnly?: boolean;
  /** the sheikh's own book */
  book?: number;
  color?: string;
  key: string;
}

export const LAYERS = ['', 'الصحابة', 'التابعون', 'الأئمة', 'أصحاب المصنفات', 'القرنان السادس والسابع', 'القرن الثامن وما بعده', 'العصر الحديث'];

/** The site's category colours, lightened to show on the dark background. */
const CAT: Record<string, string> = { zuhd: '#6FB592', akhira: '#A78BC9', quran: '#5FAFC6', asma: '#E0B04E', ibadat: '#D08A68', hadith: '#D77474', family: '#9DBB62', turath: '#8FA3BE' };
export const bookGroups = categories.map((c) => ({ id: c.id, label: c.label, short: c.id === 'turath' ? 'أعمال على التراث' : c.label, color: CAT[c.id] }));

const layerOf = (p: RawPerson) => {
  if (p.d === null) return Number(p.l.slice(1));
  return p.d <= 250 ? 3 : p.d <= 463 ? 4 : p.d <= 700 ? 5 : p.d <= 1300 ? 6 : 7;
};
const sum = (m: Mention[]) => m.reduce((n, [, p]) => n + p.length, 0);

export type MapData = ReturnType<typeof build>;

function build(raw: Raw) {
  const find = (k: string): LibraryTitle => {
    const t = libraryTitles.find((x) => x.slug === k || x.title === k);
    if (!t) throw new Error('no such book: ' + k);
    return t;
  };
  const books = raw.books.map((b) => ({ ...find(b.k), pages: b.n }));
  const bookAt = new Map(books.map((b, i) => [b.title, i]));
  const items = new Map<string, Item>();
  const add = (i: Omit<Item, 'key' | 'pages'>) => items.set(i.id, { ...i, pages: sum(i.mentions), key: normalizeArabic(i.name) });

  add({ id: 'nabi', kind: 'nabi', name: 'رسول الله ﷺ', layer: 0, death: null, mentions: [] });
  add({ id: 'self', kind: 'self', name: 'محمد شومان', layer: 8, death: null, mentions: [] });
  for (const p of raw.persons) add({ id: p.id, kind: 'person', name: p.n, layer: layerOf(p), death: p.d, mentions: [...p.m].sort((a, b) => b[1].length - a[1].length), chainOnly: !!p.c });
  for (const s of raw.src) add({ id: 's:' + s.id, kind: 'src', name: s.n, layer: 0, death: null, author: s.a, mentions: [...s.m].sort((a, b) => b[1].length - a[1].length) });
  books.forEach((b, i) => add({ id: 'b:' + i, kind: 'book', name: b.title, layer: 9, death: null, mentions: [], book: i, color: CAT[b.category] }));

  const ev = Object.fromEntries(Object.entries(raw.ev).map(([id, e]) => [id, { ...e, id }])) as Record<string, Evidence>;
  return { books, bookAt, items, rel: raw.rel, chains: raw.chains, ev };
}

export const loadMap = () => fetch('map/map.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((r: Raw) => build(r));
