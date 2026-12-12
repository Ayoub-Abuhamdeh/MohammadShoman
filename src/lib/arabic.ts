/** Normalise Arabic for search: strip tashkeel/tatweel, unify alef forms, ة→ه, ى→ي. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .trim();
}

const EASTERN = '٠١٢٣٤٥٦٧٨٩';
/** Eastern Arabic numerals — used ONLY for years in display headings (one consistent rule). */
export const toEastern = (s: string | number): string => String(s).replace(/\d/g, (d) => EASTERN[+d]);
