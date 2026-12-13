import { libraryTitles, type LibraryTitle } from './books';

/**
 * «من أين أبدأ؟»: short reading paths by topic.
 * The SITE's own suggestion, picked from the book titles: not chosen by the Sheikh or his family (the page says so).
 * Books are listed by title; each must match a title in the full list.
 */
const raw: { id: string; title: string; line: string; books: string[] }[] = [
  {
    id: 'heart', title: 'إصلاح القلب', line: 'للرجوع إلى الله ومحاسبة النفس والثبات.',
    books: ['الفرار إلى الله تعالى', 'مختصر معاتبة النفس', 'أسباب الثبات على الدين', 'كشف الكرب وإزالة الهم والغم', 'أفراح الروح'],
  },
  {
    id: 'names', title: 'معرفة الله بأسمائه', line: 'مدخل إلى الأسماء الحسنى ومعانيها.',
    books: ['الله لا إله إلا هو له الأسماء الحسنى', 'معيّة الله', 'شرح اسم الله اللطيف', 'شرح اسمي الله الرحمن الرحيم', 'الاسم الأعظم'],
  },
  {
    id: 'akhira', title: 'الاستعداد للآخرة', line: 'من التذكير بيوم الحسرة إلى وصف الجنة.',
    books: ['وأنذرهم يوم الحسرة', 'يا ليتني قدمت لحياتي', 'أسئلة يوم القيامة', 'أبواب الجنة', 'الفردوس الأعلى'],
  },
  {
    id: 'daily', title: 'العبادة والذكر كل يوم', line: 'أذكار وعبادات يحافظ عليها المسلم في يومه.',
    books: ['أذكار الصباح والمساء للعوام', 'شأن صلاة الفجر', 'شأن الاستغفار', 'مختصر الأذكار المضاعفة', 'غراس الجنة'],
  },
  {
    id: 'quran', title: 'مع القرآن', line: 'وقفات مع آيات وسور من كتاب الله.',
    books: ['عظمة القرآن', 'استجيبوا لربكم', 'ألهاكم التكاثر', 'دموع القراء', 'طريق النور (نور على نور)'],
  },
];

export interface ReadingPath { id: string; title: string; line: string; books: LibraryTitle[] }

export const readingPaths: ReadingPath[] = raw.map((p) => ({
  ...p,
  books: p.books.map((t) => {
    const b = libraryTitles.find((x) => x.title === t);
    if (!b) throw new Error(`paths.ts: no book titled «${t}»`);
    return b;
  }),
}));
