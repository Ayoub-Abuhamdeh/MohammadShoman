// 01-verified-content.md §5 (10 rows). Display text from 02-website-sections.md §2.
export type Stage = 'baby' | 'student' | 'seeker' | 'young' | 'man' | 'mature' | 'elder' | 'old';
export type Decor = 'cradle' | 'math' | 'teacher' | 'book' | 'stack' | 'students' | 'screen' | 'writing';

export interface TimelineEntry {
  id: string;
  label: string; // year, or text label when there is no year
  hijri?: string;
  title: string;
  body: string;
  stage: Stage;
  decor: Decor;
  sourceIds: string[];
  isUploadDate: boolean;
}

export const timeline: TimelineEntry[] = [
  {
    id: 't1958', label: '1958', hijri: '1377هـ', title: 'الميلاد',
    body: 'وُلد في عمّان يوم 25 مارس 1958 (5 رمضان 1377هـ)، لعائلة أصلها من مدينة الرملة في فلسطين.',
    stage: 'baby', decor: 'cradle', sourceIds: ['S1'], isUploadDate: false,
  },
  {
    id: 'tstudy', label: 'سنوات الدراسة', title: 'الرياضيات',
    body: 'درس الرياضيات في كلية العلوم بالأردن.',
    stage: 'student', decor: 'math', sourceIds: ['S1'], isUploadDate: false,
  },
  {
    id: 'tseek', label: 'سنوات الطلب', title: 'مجالس العلم',
    body: 'لازم الشيخ عبد الله عزام نحو خمس سنوات، واستفاد من الشيخ محمد ناصر الدين الألباني علماً كثيراً، وجمع أسئلته له في كتاب مخطوط نحو 400 صفحة.',
    stage: 'seeker', decor: 'teacher', sourceIds: ['S1'], isUploadDate: false,
  },
  {
    id: 't1988', label: '1988', hijri: '1408هـ', title: 'أول كتاب',
    body: 'صدر أول كتبه "الخوف من الله تعالى" سنة 1408هـ.',
    stage: 'young', decor: 'book', sourceIds: ['S1'], isUploadDate: false,
  },
  {
    id: 't2001a', label: '2001', hijri: '1422هـ', title: 'في علم الحديث',
    body: 'صدر "أحاديث السنن الأربعة الموضوعة بحكم العلامة الألباني" عن دار ابن عفان، الطبعة الأولى.',
    stage: 'man', decor: 'stack', sourceIds: ['S4'], isUploadDate: false,
  },
  {
    id: 't2001b', label: '2001', title: 'ألهاكم التكاثر',
    body: 'صدر "ألهاكم التكاثر" عن دار الحسن للنشر والتوزيع.',
    stage: 'man', decor: 'stack', sourceIds: ['S11'], isUploadDate: false,
  },
  {
    id: 't2005', label: '2005', title: 'أكثر من 30 كتاباً',
    body: 'كتب تلميذه لؤي الجزازي ترجمته (9 ديسمبر 2005)، وقد زادت مؤلفاته المطبوعة على ثلاثين كتاباً، وله تلاميذ كثيرون في عمّان من الخطباء والوعاظ والمدرسين والكتّاب.',
    stage: 'mature', decor: 'students', sourceIds: ['S1'], isUploadDate: false,
  },
  {
    id: 't2017', label: '2017', title: 'الكتب رقمياً',
    body: 'بدأت كتبه تُرفع على مكتبة نور: "الفرار إلى الله تعالى" (15 مايو)، و"مختصر الأذكار المضاعفة" (18 يونيو)، و"دعوة الأنام إلى دار السلام" (21 ديسمبر).',
    stage: 'elder', decor: 'screen', sourceIds: ['S10', 'S15', 'S14'], isUploadDate: true,
  },
  {
    id: 't2018', label: '2018', title: 'ألهاكم التكاثر رقمياً',
    body: 'رُفع "ألهاكم التكاثر" على مكتبة نور (27 نوفمبر).',
    stage: 'elder', decor: 'screen', sourceIds: ['S11'], isUploadDate: true,
  },
  {
    id: 't2025', label: '2025', title: 'أحدث الكتب المرفوعة',
    body: 'رُفع كتابا "العزة" (17 أغسطس) و"مختصر معاتبة النفس" (23 أغسطس) في أغسطس 2025.',
    stage: 'old', decor: 'writing', sourceIds: ['S12', 'S13'], isUploadDate: true,
  },
];

export const STAGE_ORDER: Stage[] = ['baby', 'student', 'seeker', 'young', 'man', 'mature', 'elder', 'old'];
export const STAGE_LABELS: Record<Stage, string> = {
  baby: 'رضيع', student: 'طالب جامعي', seeker: 'طالب علم', young: 'شاب',
  man: 'رجل', mature: 'رجل ناضج', elder: 'كهل', old: 'شيخ كبير',
};
