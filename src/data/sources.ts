// Sources exactly as listed in 01-verified-content.md §10.
// URLs are kept verbatim (some contain Arabic). Use `sourceHref()` to build hrefs.
// Note: the source file has no S8.

export interface Source {
  id: string;
  name: string;
  url: string;
}

export const sources: Source[] = [
  { id: 'S1', name: 'صفحة المؤلف وترجمته، مكتبة نور، ص1', url: 'https://www.noor-book.com/en/u/Muna-Mohd2n9/books' },
  { id: 'S2', name: 'مكتبة نور، ص2', url: 'https://www.noor-book.com/en/u/Muna-Mohd2n9/books?page=2' },
  { id: 'S3', name: 'مكتبة نور، ص3', url: 'https://www.noor-book.com/en/u/Muna-Mohd2n9/books?page=3' },
  { id: 'S4', name: 'مركز ودود: أحاديث السنن الأربعة الموضوعة', url: 'https://wadod.net/bookshelf/book/1071' },
  {
    id: 'S5',
    name: 'المجلة العربية: أحاديث السنن الأربعة الموضوعة',
    url: 'https://www.alarabimag.com/books/33355-%D8%A3%D8%AD%D8%A7%D8%AF%D9%8A%D8%AB-%D8%A7%D9%84%D8%B3%D9%86%D9%86-%D8%A7%D9%84%D8%A3%D8%B1%D8%A8%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D9%88%D8%B6%D9%88%D8%B9%D8%A9.html',
  },
  { id: 'S6', name: 'مكتبة نور: دعوة الأنام (وصف "باحث وكاتب")', url: 'https://www.noor-book.com/en/ebook-دعوة-الأنام-إلى-دار-السلام-pdf' },
  {
    id: 'S7',
    name: 'المجلة العربية: اللؤلؤ المصنوع',
    url: 'https://www.alarabimag.com/books/33911-%D8%A7%D9%84%D9%84%D8%A4%D9%84%D8%A4-%D8%A7%D9%84%D9%85%D8%B5%D9%86%D9%88%D8%B9-%D9%81%D9%8A-%D8%A7%D9%84%D8%A3%D8%AD%D8%A7%D8%AF%D9%8A%D8%AB.html',
  },
  { id: 'S9', name: 'تراث (مكتبة المسجد النبوي): الفرار إلى الله', url: 'https://turath.io/book/1035878' },
  { id: 'S10', name: 'مكتبة نور: الفرار إلى الله تعالى', url: 'https://www.noor-book.com/en/ebook-الفرار-إلى-الله-تعالى-pdf' },
  { id: 'S11', name: 'مكتبة نور: ألهاكم التكاثر', url: 'https://www.noor-book.com/en/ebook-ألهاكم-التكاثر-pdf' },
  { id: 'S12', name: 'مكتبة نور: العزة', url: 'https://www.noor-book.com/en/ebook-العزة-pdf' },
  { id: 'S13', name: 'مكتبة نور: مختصر معاتبة النفس', url: 'https://www.noor-book.com/en/ebook-مختصر-معاتبة-النفس-pdf' },
  { id: 'S14', name: 'مكتبة نور: دعوة الأنام إلى دار السلام', url: 'https://www.noor-book.com/en/ebook-دعوة-الأنام-إلى-دار-السلام-pdf' },
  { id: 'S15', name: 'مكتبة نور: مختصر الأذكار المضاعفة', url: 'https://www.noor-book.com/en/ebook-مختصر-الأذكار-المضاعفة-pdf' },
  // run by the Sheikh's family: the books as PDF files, with covers
];

export const sourceById = (id: string): Source | undefined => sources.find((s) => s.id === id);

/** Build an href from a verbatim URL. Already-encoded URLs (containing %XX) are left untouched. */
export const sourceHref = (url: string): string => (/%[0-9A-Fa-f]{2}/.test(url) ? url : encodeURI(url));

export const NOOR_AUTHOR_PAGES: Record<1 | 2 | 3, string> = {
  1: sources[0].url,
  2: sources[1].url,
  3: sources[2].url,
};
