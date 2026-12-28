const EASTERN = '٠١٢٣٤٥٦٧٨٩';
/** Arabic numerals, with the Arabic thousands mark: 16,261 → ١٦٬٢٦١. A code like S1 stays as it is. Shown text gets this by itself (lib/jsx). */
export const toEastern = (s: string | number): string =>
  String(s).replace(/(\d),(?=\d{3}(?!\d))/g, '$1٬').replace(/[A-Za-z]\d+|\d/g, (d) => EASTERN[+d] ?? d);
/** ٥ → 5, so a search finds a number typed either way. */
export const latinDigit = (d: string): string => String(EASTERN.indexOf(d));

/** Normalise Arabic for search: strip tashkeel/tatweel, unify alef forms, ة→ه, ى→ي, ٥→5. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, latinDigit)
    .toLowerCase()
    .trim();
}
