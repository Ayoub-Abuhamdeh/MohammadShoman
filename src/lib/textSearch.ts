/**
 * Search inside the books: text read from the PDF pages by OCR (public/text/books.json, made once from the Drive PDFs).
 * Loaded only when someone searches. Each page's text has no tashkeel, so the 1:1 letter folding below
 * keeps positions the same and the match can be cut out of the original text for the snippet.
 */
import { latinDigit } from './arabic';

export interface TextBook { s: string; p: string[] }
interface Loaded { books: TextBook[]; folded: string[][] }

/** One letter in, one letter out (so positions stay the same). */
const fold = (s: string) => s.replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, latinDigit);
const STRIP = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
export const foldQuery = (q: string) => fold(q.replace(STRIP, '')).replace(/\s+/g, ' ').trim();

let loading: Promise<Loaded> | null = null;
export function loadText(): Promise<Loaded> {
  loading ??= fetch('text/books.json')
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d: { books: TextBook[] }) => ({ books: d.books, folded: d.books.map((b) => b.p.map(fold)) }))
    .catch((e) => { loading = null; throw e; });
  return loading;
}

export interface Hit { page: number; before: string; match: string; after: string }
export interface BookHits { slug: string; count: number; hits: Hit[] }

/** Up to `perBook` snippets per book; books with the most matching pages first. */
export function search(data: Loaded, q: string, perBook = 3): BookHits[] {
  const fq = foldQuery(q);
  if (fq.length < 2) return [];
  const out: BookHits[] = [];
  data.books.forEach((b, bi) => {
    let count = 0; const hits: Hit[] = [];
    data.folded[bi].forEach((page, pi) => {
      const i = page.indexOf(fq);
      if (i < 0) return;
      count++;
      if (hits.length < perBook) {
        const src = b.p[pi];
        const a = Math.max(0, i - 60), z = Math.min(src.length, i + fq.length + 60);
        hits.push({
          page: pi + 1,
          before: (a > 0 ? '…' : '') + src.slice(a, i).replace(/\s+/g, ' '),
          match: src.slice(i, i + fq.length),
          after: src.slice(i + fq.length, z).replace(/\s+/g, ' ') + (z < src.length ? '…' : ''),
        });
      }
    });
    if (count) out.push({ slug: b.s, count, hits });
  });
  return out.sort((x, y) => y.count - x.count);
}
