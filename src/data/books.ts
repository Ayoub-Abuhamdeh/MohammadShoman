// Featured books: 01-verified-content.md §6. Full title list: §8.
import { sourceById } from './sources';
import { NOOR_EBOOK, noorSlugs } from './noorLinks';
import { NOOR_COVER, coverFile } from './noorCovers';
import { noorNew } from './noorNew';
import { SUNAN_DRIVE_ID, driveExtras, driveFile, driveIds, driveOnly } from './drive';
import { bookInfo } from './bookInfo';
import { hdCovers } from './hdCovers';

export type CategoryId = 'zuhd' | 'akhira' | 'quran' | 'asma' | 'ibadat' | 'hadith' | 'family' | 'turath';

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

// Categories from 02-website-sections.md §3b.
export const categories: Category[] = [
  { id: 'zuhd', label: 'التزكية والرقائق', color: '#2F5D46' },
  { id: 'akhira', label: 'الآخرة', color: '#4A3A5E' },
  { id: 'quran', label: 'القرآن والتفسير', color: '#1E4D5C' },
  { id: 'asma', label: 'الأسماء الحسنى', color: '#7A5A1E' },
  { id: 'ibadat', label: 'العبادات والأذكار', color: '#5C3B2E' },
  { id: 'hadith', label: 'الحديث والقصص', color: '#6B2C2C' },
  { id: 'family', label: 'الأسرة والمجتمع', color: '#3D4F2A' },
  { id: 'turath', label: 'أعمال على تراث ابن القيم وابن تيمية وابن سعدي', color: '#34404F' },
];

export const categoryById = (id: CategoryId): Category => categories.find((c) => c.id === id)!;

export interface FeaturedBook {
  id: string;
  title: string;
  category: CategoryId;
  topic: string; // "الموضوع" column of §6
  publisher: string | null;
  year: string | null;
  pages: string | null;
  note?: string;
  summary: string | null;
  downloadUrl: string;
  sourceIds: string[];
  color: string;
  /** Real cover image in /public (from the library list, or the family's Drive). */
  coverImage?: string;
  /** The book as a PDF in the family's Drive (filled in from the library list below). */
  driveUrl?: string;
  extras?: BookLink[];
}

/** An extra file of a book: a short version, or a chapter on its own. */
export interface BookLink { label: string; url: string }

const url = (id: string) => sourceById(id)!.url;

export const featuredBooks: FeaturedBook[] = [
  {
    id: 'khawf', title: 'الخوف من الله تعالى', category: 'zuhd', topic: 'الرقائق',
    publisher: null, year: '1408هـ / 1988م (الطبعة الأولى)', pages: null,
    note: 'على مكتبة نور طبعتان (الأولى والثالثة).',
    summary: null, downloadUrl: NOOR_EBOOK + 'الخوف-من-الله-تعالى-pdf', sourceIds: ['S3'], color: '#2F5D46',
  },
  {
    id: 'sunan', title: 'أحاديث السنن الأربعة الموضوعة بحكم العلامة محمد ناصر الدين الألباني', category: 'hadith', topic: 'الحديث',
    publisher: 'دار ابن عفان، الطبعة الأولى', year: '1422هـ / 2001م', pages: '92 (نسخة PDF)',
    summary: 'جمع للأحاديث التي حكم عليها الألباني بالوضع في السنن الأربعة (العنوان نفسه يصف المحتوى).',
    downloadUrl: url('S4'), sourceIds: ['S4', 'S5'], color: '#6B2C2C',
  },
  {
    id: 'lulu', title: 'اللؤلؤ المصنوع في الأحاديث والآثار التي حكم عليها الإمام النووي في المجموع', category: 'hadith', topic: 'الحديث',
    publisher: null, year: null, pages: '624 (نسخة PDF)',
    summary: 'جمع للأحاديث والآثار التي حكم عليها النووي في كتابه "المجموع" (العنوان نفسه يصف المحتوى).',
    downloadUrl: url('S7'), sourceIds: ['S7', 'S3'], color: '#7A3A2A',
  },
  {
    id: 'takathur', title: 'ألهاكم التكاثر', category: 'quran', topic: 'تفسير تحليلي لسورة التكاثر',
    publisher: 'دار الحسن للنشر والتوزيع', year: '2001', pages: '48',
    summary: 'تفسير تحليلي لسورة التكاثر، يبيّن معنى الإلهاء والتكاثر، وينقل رأي ابن القيم في أن المذموم هو التكاثر في الدنيا للمفاخرة، ويتناول مراتب اليقين والسؤال عن النعيم.',
    downloadUrl: url('S11'), sourceIds: ['S11'], color: '#1E4D5C',
  },
  {
    id: 'firar', title: 'الفرار إلى الله تعالى', category: 'zuhd', topic: 'التزكية: التوبة وشروطها الثمانية وعوائق الطريق',
    publisher: 'دار ابن عفان', year: null, pages: '286 (نور) / 292 (نسخة مكتبة المسجد النبوي)',
    summary: 'يعرض الفرار إلى الله انتقالًا من المعصية إلى الطاعة ومن أسباب السخط إلى أسباب الرحمة، ويعتمد على تفاسير الطبري والبغوي والبيضاوي، ويتناول التقوى بدرجاتها الثلاث، وآثار الذنوب، وشروط التوبة الثمانية، وعوائق الطريق الثلاثة: الشيطان والنفس الأمارة والدنيا ورفقاء السوء.',
    downloadUrl: url('S10'), sourceIds: ['S10', 'S9'], color: '#24503C',
  },
  {
    id: 'muataba', title: 'مختصر معاتبة النفس', category: 'zuhd', topic: 'التزكية: النفس الأمارة واللوامة والمطمئنة',
    publisher: 'المؤلف (نشر رقمي)', year: null, pages: '260',
    summary: 'منهج لتزكية النفس بمخاطبتها، من القرآن والسنة وأقوال السلف، يقسم أحوال النفس إلى أمارة ولوامة ومطمئنة، ويتناول مداخل الشيطان ومراقبة الخواطر والخوف من الله، والوقاية من ملهيات العصر كالشاشات والهواتف.',
    downloadUrl: url('S13'), sourceIds: ['S13'], color: '#3A6B50',
  },
  {
    id: 'izza', title: 'العزة', category: 'quran', topic: 'تفسير موضوعي لمفهوم العزة واسم الله العزيز',
    publisher: 'المؤلف (نشر رقمي)', year: null, pages: '120',
    summary: '"يتناول الكتاب مفهوم العزة من منظور شرعي وتفسيري"، ويعرّفها بالمنعة والرفعة والقوة والغلبة، وأنها تُنال بالإيمان والطاعة وتلاوة كتاب الله، ويتناول آية فاطر 10 واسم الله العزيز.',
    downloadUrl: url('S12'), sourceIds: ['S12'], color: '#7A5A1E',
  },
  {
    id: 'daawa', title: 'دعوة الأنام إلى دار السلام', category: 'akhira', topic: 'وصف الجنة',
    publisher: 'المؤلف (نشر رقمي)', year: null, pages: '63',
    summary: '"يستهل الكتاب بتقرير توحيد الله وبيان ملكيته المطلقة للكون العلوي والسفلي"، ثم يصف الجنة "دار السلام" وصفًا حسيًا مفصلًا.',
    downloadUrl: url('S14'), sourceIds: ['S14'], color: '#4A3A5E',
  },
  {
    id: 'adhkar', title: 'مختصر الأذكار المضاعفة', category: 'ibadat', topic: 'الأذكار',
    publisher: 'المؤلف (نشر رقمي)', year: null, pages: '14',
    summary: 'يتناول الأذكار الجامعة للتسبيح والتحميد مثل "سبحان الله وبحمده عدد خلقه ورضا نفسه وزنة عرشه ومداد كلماته"، مع كلام ابن القيم في تفضيلها.',
    downloadUrl: url('S15'), sourceIds: ['S15'], color: '#5C3B2E',
  },
];

export interface LibraryTitle {
  title: string;
  /** Noor author-list page the title is on; none for books only in the family's Drive. */
  noorPage?: 1 | 2 | 3;
  /** The book's own page on noor-book.com (not the author page). */
  noorUrl?: string;
  /** The book as a PDF in the family's Drive. */
  driveUrl?: string;
  extras?: BookLink[];
  /** Key in shareable links (#book=<slug>): the Noor slug, or the title for Drive-only books. */
  slug: string;
  /** Real cover image (local copy); none -> drawn cover. */
  cover?: string;
  category: CategoryId;
  /** From the book's PDF on Drive (bookInfo.ts): page count, and edition / publisher from its copyright page. */
  pages?: number;
  edition?: string;
  publisher?: string;
  /** Where the title is listed (Noor page S1-S3). None for books that are only in the family's files. */
  sourceId?: string;
}

// NOTE: categories below are INFERRED FROM THE TITLES ONLY (02-website-sections.md §3b);
// no source states the category of these books.
type Row = [string, CategoryId];
const page1: Row[] = [
  ['وأنذرهم يوم الحسرة', 'akhira'],
  ['شرح اسم الله اللطيف', 'asma'],
  ['الله لا إله إلا هو له الأسماء الحسنى', 'asma'],
  ['الاهتمام بأقوال شيخ الإسلام 1', 'turath'],
  ['يا قوم', 'quran'],
  ['أيام نوافل الصيام', 'ibadat'],
  ['روائع البيان في التناسب بين فواتح وخواتم سور القرآن', 'quran'],
  ['هل بسم الله ... آية من الفاتحة؟!', 'quran'],
  ['ماذا تنتظرون؟!', 'akhira'],
  ['خوف مقام الرب جل جلاله', 'zuhd'],
  ['إنني أنا الله', 'asma'],
  ['اشتقاق اسم الله', 'asma'],
  ['سوف تعلمون', 'akhira'], // TODO verify: Noor's own page title is "سوغ تعلمون" (likely an upload typo); link works
  ['اقترب للناس حسابهم', 'akhira'],
  ['يا ليتني قدمت لحياتي', 'akhira'],
  ['نبئ عبادي', 'quran'],
  ['شدة عذاب الله', 'akhira'],
  ['اقتران اسمي الله الغفور الرحيم', 'asma'],
  ['إعراب كذلك في القرآن الكريم', 'quran'],
  ['رب ارجعون', 'akhira'],
  ['مواضيع قرآنية 1', 'quran'],
  ['أذكار الصباح والمساء والنوم', 'ibadat'],
  ['رسالة إلى محجبة لكن على الموضة', 'family'],
  ['شأن القيام والصيام وذروة السنام', 'ibadat'],
  ['إنا أعطيناك الكوثر', 'quran'],
  ['مختصر معاتبة النفس', 'zuhd'],
  ['مثل الحياة الدنيا', 'zuhd'],
  ['صفات الأبرار والمقربين وثوابهم', 'zuhd'],
  ['شأن صلاة الفجر', 'ibadat'],
  ['الدرر البهية في المواعظ الجوزية', 'turath'],
  ['الإلمام بأحاديث وآثار تاريخ الإسلام', 'hadith'],
  ['تحفة العلماء', 'zuhd'],
  ['محبة الله (المختصر)', 'zuhd'],
  ['أضواء على جواب شيخ الإسلام', 'turath'],
  ['معيّة الله', 'asma'],
  ['ارجع فصلِّ فإنك لم تصلِّ', 'ibadat'],
];
const page2: Row[] = [
  ['الرسالة (روح العالم)', 'family'],
  ['لو محذوفة الجواب في القرآن الكريم', 'quran'],
  ['وداع الشهداء', 'family'],
  ['قناديل الشهداء', 'family'],
  ['مختصر الأذكار المضاعفة', 'ibadat'],
  ['آمنوا به أو لا تؤمنوا', 'quran'],
  ['الاسم الأعظم', 'asma'],
  ['يوم التناد', 'akhira'],
  ['معاني الأذكار المشهورة', 'ibadat'],
  ['سابقوا', 'zuhd'],
  ['الخسران المبين', 'akhira'],
  ['والله غالب على أمره = يا أهل غزة', 'family'],
  ['أبواب الجنة', 'akhira'],
  ['محبة الله (النسخة المحدّثة)', 'zuhd'],
  ['أولو الألباب / العقلاء', 'quran'],
  ['الأسماء الحسنى / المضافة', 'asma'],
  ['شأن الاستغفار', 'ibadat'],
  ['التمهيد للآخرة (فلأنفسهم يمهدون)', 'akhira'],
  ['عظمة القرآن', 'quran'],
  ['الأسباب المعينة على قيام الليل', 'ibadat'], // same book as «تتجافى»: listed once, see sameBook
  ['الفوائد والقواعد في تزكية النفس والسلوك', 'zuhd'],
  ['لماذا لا أستطيع ترك المعاصي رغم أنني...', 'zuhd'],
  ['طريق النور (نور على نور)', 'quran'],
  ['العزة', 'quran'],
  ['أيها الجاهلون', 'quran'],
  ['أسباب الثبات على الدين', 'zuhd'],
  ['حكايات على ألسنة الحيوانات', 'hadith'],
  ['الاعتبار بأقوال الماضين عند الموت والاحتضار', 'akhira'],
  ['الندامة الكبرى', 'akhira'],
  ['الفرار إلى الله تعالى', 'zuhd'],
  ['صحيح القصص النبوي', 'hadith'],
  ['معاتبة النفس (النسخة المحدّثة)', 'zuhd'],
  ['كنوز من تحت العرش', 'ibadat'],
  ['الفردوس الأعلى', 'akhira'],
  ['دموع القراء', 'quran'],
  ['رؤية النبي ﷺ في المنام', 'hadith'],
];
const page3: Row[] = [
  ['غراس الجنة', 'ibadat'],
  ['بلوغ الأمل في تقرير قاعدة الجزاء من جنس العمل', 'zuhd'],
  ['ألهاكم التكاثر', 'quran'],
  ['المشوق إلى ذكر الله تعالى', 'ibadat'],
  ['الخوف من الله تعالى (الطبعة 3)', 'zuhd'],
  ['الخوف من الله تعالى (الطبعة 1)', 'zuhd'],
  ['صفات الزوجة الصالحة', 'family'],
  ['شرح الأسماء الحسنى لابن سعدي ومعه الطريقة المثلى في إحصاء الأسماء', 'turath'],
  ['الفوائد الفقهية', 'turath'], // on Noor: «الفوائد المتعلقة بالفتوى للإمام ابن قيم الجوزية»; renamed 28 Dec 2026
  ['الفروق عند الإمام ابن قيم الجوزية', 'turath'],
  ['سرير المنايا (النعش)', 'akhira'],
  ['ذم الكسل', 'zuhd'],
  ['الأذكار المضاعفة', 'ibadat'],
  ['شأن العافية (الملك الخفي)', 'zuhd'],
  ['التحذير من اليمين الغموس', 'family'],
  ['كشف الكرب وإزالة الهم والغم', 'zuhd'],
  ['السعي المشكور', 'zuhd'],
  ['الخصال الموجبة لصلاة الملائكة', 'hadith'],
  ['بشرى المتقين في الحياة الدنيا وفي الآخرة', 'akhira'],
  ['المشوق إلى الحور العين', 'akhira'],
  ['أسئلة يوم القيامة', 'akhira'],
  ['اللؤلؤ المصنوع في الأحاديث والآثار التي حكم عليها الإمام النووي في المجموع', 'hadith'],
  ['دعوة الأنام إلى دار السلام', 'akhira'],
  ['مختصر أذكار وأدعية الوباء - كورونا', 'ibadat'],
  ['أذكار وأدعية الوباء - كورونا', 'ibadat'],
];

const toTitles = (rows: Row[], noorPage: 1 | 2 | 3): LibraryTitle[] => {
  const slugs = noorSlugs[noorPage];
  if (slugs.length !== rows.length) console.warn(`noorLinks page ${noorPage}: ${slugs.length} slugs for ${rows.length} titles`);
  return rows.map(([title, category], i) => ({
    title, noorPage, category, noorUrl: NOOR_EBOOK + slugs[i], slug: slugs[i], cover: coverFile(noorPage, i), sourceId: `S${noorPage}`,
    driveUrl: driveIds[title] ? driveFile(driveIds[title]) : undefined,
    extras: driveExtras[title]?.map((x) => ({ label: x.label, url: driveFile(x.id) })),
  }));
};

// books added from the family's files; some were put on Noor later. The slug stays title-based so shared links keep working
const fromDrive: LibraryTitle[] = driveOnly.map((d) => ({
  title: d.title, category: d.category, cover: d.cover, slug: d.slug ?? d.title.replace(/[()]/g, '').trim().replace(/\s+/g, '-'),
  driveUrl: driveFile(d.id),
  ...(d.noor ? { noorUrl: NOOR_EBOOK + d.noor, sourceId: 'S1' } : {}),
  extras: d.shorts.length ? d.shorts.map((s) => ({ label: s.label, url: driveFile(s.id) })) : undefined,
}));

const fromNoorNew: LibraryTitle[] = noorNew.map((n) => ({
  title: n.title, category: n.category, noorUrl: NOOR_EBOOK + n.slug, slug: n.slug,
  cover: `${NOOR_COVER}covers_cache_jpg/${n.cover}.jpg.jpg`, pages: n.pages, sourceId: 'S1',
  driveUrl: driveIds[n.title] ? driveFile(driveIds[n.title]) : undefined,
}));

// on the shelf but not on Noor: listed too so the full list (and «قائمتي») has every book; the popup shows the shelf details
const sunanTitle: LibraryTitle = {
  title: 'أحاديث السنن الأربعة الموضوعة بحكم العلامة محمد ناصر الدين الألباني', category: 'hadith', cover: 'covers/sunan.jpg',
  slug: 'أحاديث-السنن-الأربعة-الموضوعة', driveUrl: driveFile(SUNAN_DRIVE_ID), sourceId: 'S4',
};

/** Noor slug of a book that is already listed under another slug -> that slug. Kept so shared links still open. */
const sameBook: Record<string, string> = { 'الأسباب-المعينة-على-قيام-الليل-pdf': 'تتجافى' };

/** Left out on purpose for now (28 Dec 2026); to show one again, delete it here. */
const hidden = new Set(['وداع الشهداء', 'قناديل الشهداء']);

export const libraryTitles: LibraryTitle[] = [...fromNoorNew, ...toTitles(page1, 1), ...toTitles(page2, 2), ...toTitles(page3, 3), sunanTitle, ...fromDrive]
  .filter((t) => !sameBook[t.slug] && !hidden.has(t.title))
  .map((t) => ({ ...t, ...bookInfo[t.title], cover: hdCovers[t.title] ?? t.cover }));

export const bookBySlug = (slug: string) => libraryTitles.find((t) => t.slug === (sameBook[slug] ?? slug));

// Featured books take the real cover and Drive file of the same title in the library, when it is there.
for (const b of featuredBooks) {
  const t = libraryTitles.find((x) => x.title === b.title || x.noorUrl === b.downloadUrl);
  b.coverImage ??= t?.cover;
  b.driveUrl ??= t?.driveUrl;
  b.extras ??= t?.extras;
}
const sunan = featuredBooks.find((b) => b.id === 'sunan');
if (sunan) { sunan.coverImage = 'covers/sunan.jpg'; sunan.driveUrl = driveFile(SUNAN_DRIVE_ID); }

export const countsByCategory = (): Record<CategoryId, number> => {
  const out = Object.fromEntries(categories.map((c) => [c.id, 0])) as Record<CategoryId, number>;
  libraryTitles.forEach((t) => out[t.category]++);
  return out;
};
