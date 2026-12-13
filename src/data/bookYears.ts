import { bookInfo } from './bookInfo';
import { libraryTitles, type LibraryTitle } from './books';

/**
 * The year (Hijri) of each book, read from the book itself (Drive PDFs, checked by eye on 13 Dec 2026):
 * - 'release': the first edition year on its copyright page (from bookInfo.ts, or listed below).
 * - 'signed': no first edition year in the file, so the date the Sheikh wrote under his name
 *   at the end of the introduction (or of the book). That is when he finished writing it.
 * Later editions (الطبعة الثانية، طبعة جديدة) are NOT used: they would count an old book again.
 * Books with neither stay without a year.
 */
export type YearBasis = 'release' | 'signed';
export interface BookYear { hijri: number; basis: YearBasis }

/** First edition year that is not in bookInfo.ts. */
const release: Record<string, number> = {
  'ألهاكم التكاثر': 1422, // copyright page: دار الحسن، عمّان، 2001م / 1422هـ
  'أحاديث السنن الأربعة الموضوعة بحكم العلامة محمد ناصر الدين الألباني': 1422, // دار ابن عفان، الطبعة الأولى (S4)
  'الخوف من الله تعالى (الطبعة 1)': 1408, // الطبعة الأولى 1408هـ (S1)
};

/** Date under the Sheikh's name, for books with no first edition year. */
const signed: Record<string, number> = {
  'المشوق إلى الحور العين': 1408, // 3 شعبان 1408، p61
  'الفرار إلى الله تعالى': 1409, // عمّان 1409، end of the introduction
  'المشوق إلى ذكر الله تعالى': 1409, // 23 ذو القعدة 1409 (the file is the 2nd edition, 1431)
  'صفات الزوجة الصالحة': 1410, // 1 ذو القعدة 1410 (the file is the 3rd edition, 1422)
  'شأن صلاة الفجر': 1411, // 1411 (the file is the 2nd edition, 1431)
  'كنوز من تحت العرش': 1413, // 25 ربيع الثاني 1413 (the file is the 2nd edition, 1440)
  'الإلمام بأحاديث وآثار تاريخ الإسلام': 1421, // 13 محرم 1421
  'ذم الكسل': 1422,
  'الفروق عند الإمام ابن قيم الجوزية': 1426, // end of the book
  'صحيح القصص النبوي': 1430,
  'أذكار الصباح والمساء والنوم': 1433,
  'أذكار الصباح (الأصل التام)': 1433,
  'العزة': 1443, // end of the book
  'الأسماء الحسنى / المضافة': 1444, // end of the book
  'والله غالب على أمره = يا أهل غزة': 1445, // 20 جمادى الأولى 1445
};

const firstEdition = (title: string): number | undefined => {
  const m = bookInfo[title]?.edition?.match(/^الطبعة الأولى، (\d{4})هـ/);
  return m ? Number(m[1]) : release[title];
};

export const bookYear = (title: string): BookYear | null => {
  const r = firstEdition(title);
  if (r) return { hijri: r, basis: 'release' };
  const s = signed[title];
  return s ? { hijri: s, basis: 'signed' } : null;
};

/** Gregorian years a Hijri year falls in (it starts in one and ends in the next). */
export const gregorianOf = (h: number): [number, number] => {
  const start = Math.floor((h - 1) * 0.970224 + 622.5);
  return [start, start + 1];
};

export interface YearGroup { hijri: number; books: { title: LibraryTitle; basis: YearBasis }[] }

/** Every Hijri year from the first dated book to the last (empty years included), with its books. */
export const booksByYear = (): { years: YearGroup[]; undated: LibraryTitle[] } => {
  const map = new Map<number, YearGroup['books']>();
  const undated: LibraryTitle[] = [];
  for (const t of libraryTitles) {
    const y = bookYear(t.title);
    if (!y) { undated.push(t); continue; }
    map.set(y.hijri, [...(map.get(y.hijri) ?? []), { title: t, basis: y.basis }]);
  }
  const ks = [...map.keys()];
  const years: YearGroup[] = [];
  for (let h = Math.min(...ks); h <= Math.max(...ks); h++) years.push({ hijri: h, books: map.get(h) ?? [] });
  return { years, undated };
};
