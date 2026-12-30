import { libraryTitles } from './books';
import { bookYear } from './bookYears';

/** Counted from the full library (Noor + the Sheikh's own copies), so the numbers follow the list. */
// two editions of one book count once: "الخوف من الله تعالى (الطبعة 1)" and "(الطبعة 3)"
export const baseTitle = (t: string) => t.replace(/\s*\(الطبعة \d+\)$/, '');
export const bookCount = new Set(libraryTitles.map((t) => baseTitle(t.title))).size;
const pages = libraryTitles.reduce((a, t) => a + (t.pages ?? 0), 0);
/** Pages, rounded down to the hundred, shown as "+15800". */
export const pageCount = Math.floor(pages / 100) * 100;
/** Hijri years from the first dated book to the latest one (see bookYears.ts). */
const years = libraryTitles.map((t) => bookYear(t.title)?.hijri).filter((y): y is number => !!y);
export const writingYears = Math.max(...years) - Math.min(...years);
