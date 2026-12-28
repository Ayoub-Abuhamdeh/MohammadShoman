// Books the Sheikh added to Noor on 19-20 Dec 2026, read from each book's Noor page on 25 Dec 2026 (page count too).
// Their PDF ids are in drive.ts since 28 Dec 2026. Covers load from Noor; if one fails, BookCover draws its own.
// Category inferred from the title and Noor's description.
import type { CategoryId } from './books';

export const noorNew: { title: string; category: CategoryId; slug: string; cover: string; pages: number }[] = [
  { title: 'تعنيف المتعلل بالتسويف', category: 'zuhd', slug: 'تعنيف-المتعلل-بالتسويف-pdf', cover: '2/e/3/0/74b135e915e304080560ff9b21981708', pages: 125 },
  { title: 'لا خوف عليهم ولا هم يحزنون', category: 'quran', slug: 'لا-خوف-عليهم-ولا-هم-يحزنون-pdf-1797778785', cover: '2/c/4/3/1d61b4bb24c43850dfbadc020fdd18bf', pages: 58 },
  { title: 'وجوه الشبه بين الماء ووحي السماء', category: 'quran', slug: 'وجوه-الشبه-بين-الماء-ووحي-السماء-pdf', cover: '2/4/3/7/93be5de02e437680632e9c67e74632fa', pages: 77 },
  { title: 'حرز الأمان من شر النفس وشر الشيطان', category: 'ibadat', slug: 'حرز-الأمان-من-شر-النفس-وشر-الشيطان-pdf', cover: '2/a/3/2/56ab527562a320169fae2c0ee2af6127', pages: 81 },
  { title: 'شرح أذكار الصلاة من التكبير إلى التسليم', category: 'ibadat', slug: 'شرح-أذكار-الصلاة-من-التكبير-إلى-التسليم-pdf', cover: '2/b/0/e/730382a38eb0e05719c0fca77b6db264', pages: 103 },
  { title: 'اللهم أعني على ذكرك وشكرك وحسن عبادتك', category: 'ibadat', slug: 'اللهم-أعني-على-ذكرك-وشكرك-وحسن-عبادتك-pdf', cover: '2/5/b/a/7c5e5b9f745bab13db926dd7b07bca2b', pages: 111 },
];
