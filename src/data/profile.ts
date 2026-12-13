// From 01-verified-content.md §1–§4. Only verified fields.
import { pageCount, writingYears } from './stats';
export const profile = {
  name: 'محمد شومان الرملي',
  shortName: 'محمد شومان الرملي',
  origin: 'الرملة، فلسطين',
  originNote: 'الرملي، نسبة إلى الرملة في فلسطين، أصل عائلته',
  birth: { gregorian: '25 مارس 1958', hijri: '5 رمضان 1377هـ', iso: '1958-03-25', place: 'عمّان، الأردن' },
  residence: 'عمّان، الأردن',
  tagline: 'باحث وكاتب إسلامي',
  noorDescription: 'باحث وكاتب',
  stats: [
    { value: 1988, prefix: '', label: 'سنة أول كتاب', sourceIds: ['S1'] },
    { value: writingYears, prefix: '', label: 'عاماً من التأليف (هجرياً)', sourceIds: ['S1', 'S2', 'S3', 'S4'] },
    { value: pageCount, prefix: '+', label: 'صفحة من تأليفه', sourceIds: ['S1', 'S2', 'S3', 'S4'] },
    { value: 2, prefix: '', label: 'شيخان بارزان (عبد الله عزام، الألباني)', sourceIds: ['S1'] },
  ],
};
