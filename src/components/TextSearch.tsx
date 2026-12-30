import { useEffect, useMemo, useState } from 'react';
import { libraryTitles, type LibraryTitle } from '../data/books';
import { baseTitle, bookCount } from '../data/stats';
import { openPage } from '../lib/pageLink';
import { loadText, search, type BookHits } from '../lib/textSearch';

type Data = Awaited<ReturnType<typeof loadText>>;
/** Shown at first; «عرض» buttons bring the rest, so nothing found stays hidden. */
const BOOKS_STEP = 40, PAGES_FIRST = 3, PAGES_STEP = 50;
/** Arabic count words: 1 صفحة واحدة, 2 صفحتان, 3–10 صفحات, 11+ صفحة. */
const booksWord = (n: number) => (n === 1 ? 'كتاب واحد' : n === 2 ? 'كتابين' : n <= 10 ? n + ' كتب' : n + ' كتاباً');
const pagesWord = (n: number) => (n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : n <= 10 ? n + ' صفحات' : n + ' صفحة');

/** Which books the search covers. Counted from the loaded text, so it stays true when books are added. */
function Coverage({ data }: { data: Data }) {
  const { count, missing } = useMemo(() => {
    const has = new Set(data.books.map((b) => b.s));
    const count = new Set(libraryTitles.filter((t) => has.has(t.slug)).map((t) => baseTitle(t.title))).size;
    return { count, missing: libraryTitles.filter((t) => !has.has(t.slug)).map((t) => `«${t.title}»`) };
  }, [data]);
  return (
    <aside role="note" aria-label="تنبيه" className="relative mb-5 overflow-hidden rounded-2xl border p-1" style={{ borderColor: 'var(--gold)', background: 'var(--card)' }}>
      <div className="flex items-center gap-4 rounded-xl border px-4 py-3" style={{ borderColor: 'color-mix(in srgb, var(--gold) 35%, transparent)', background: 'linear-gradient(to left, color-mix(in srgb, var(--gold) 16%, transparent), transparent 70%)' }}>
        {/* eight-pointed star with an open book */}
        <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0" fill="none" aria-hidden="true">
          <g fill="var(--gold)"><rect x="10" y="10" width="36" height="36" rx="2" /><rect x="10" y="10" width="36" height="36" rx="2" transform="rotate(45 28 28)" /></g>
          <circle cx="28" cy="28" r="16.5" stroke="var(--card)" strokeWidth="1.2" />
          <path d="M28 22.5c-2.6-2-5.8-2.6-9-2.3v13.6c3.2-.3 6.4.3 9 2.3 2.6-2 5.8-2.6 9-2.3V20.2c-3.2-.3-6.4.3-9 2.3zm0 0v13.6" stroke="var(--card)" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold leading-8" style={{ color: 'var(--accent)' }}>
            {missing.length ? <>البحث يشمل {count} كتاباً من {bookCount}</> : <>البحث يشمل كتب المكتبة كلها ({bookCount} كتاباً)</>}
          </p>
          {missing.length > 0 && <p className="text-sm leading-7 muted">{missing.length === 1 ? 'لم يُضف نصّه بعد' : 'لم تُضف نصوصها بعد'}: {missing.join('، ')}</p>}
        </div>
      </div>
    </aside>
  );
}

/** «داخل الكتب»: results of a search in the books' text, by book, with the page and a few words around each match. */
export default function TextSearch({ q, onOpen }: { q: string; onOpen: (t: LibraryTitle, el: Element) => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);
  const [dq, setDq] = useState(q);

  const [books, setBooks] = useState(BOOKS_STEP);
  const [open, setOpen] = useState<Record<string, number>>({}); // slug -> pages shown

  useEffect(() => { loadText().then(setData, () => setError(true)); }, []);
  useEffect(() => { const t = setTimeout(() => setDq(q), 250); return () => clearTimeout(t); }, [q]);

  const results: BookHits[] = useMemo(() => (data ? search(data, dq) : []), [data, dq]);
  useEffect(() => { setBooks(BOOKS_STEP); setOpen({}); }, [dq]);
  const bySlug = useMemo(() => new Map(libraryTitles.map((t) => [t.slug, t])), []);
  // two editions of one book count once, as in the notice
  const count = (rs: BookHits[]) => new Set(rs.map((r) => baseTitle(bySlug.get(r.slug)?.title ?? r.slug))).size;
  const found = count(results), shown = count(results.slice(0, books));
  const pages = results.reduce((n, r) => n + r.count, 0);

  if (error) return <p className="py-10 text-center muted">تعذّر تحميل نصوص الكتب. تحقق من الاتصال وأعد المحاولة.</p>;
  if (!data) return <p className="py-10 text-center muted" aria-live="polite">جارٍ تحميل نصوص الكتب… (مرة واحدة فقط)</p>;
  if (dq.trim().length < 2) return <><Coverage data={data} /><p className="py-10 text-center leading-8 muted">اكتب كلمة أو عبارة (حرفان على الأقل) للبحث داخل نصوص الكتب.</p></>;
  if (!results.length) return <><Coverage data={data} /><p className="py-10 text-center muted" aria-live="polite">لا توجد نتائج داخل الكتب.</p></>;

  return (
    <div>
      <Coverage data={data} />
      <p className="mb-4 text-sm muted" aria-live="polite">
        وُجدت في {booksWord(found)}، {pagesWord(pages)}.{results.length > books ? ` المعروض الآن أول ${shown} كتاباً، والباقي بزر «عرض المزيد من الكتب» في الأسفل.` : ''}
      </p>
      <ul className="space-y-4">
        {results.slice(0, books).map((r) => {
          const t = bySlug.get(r.slug);
          if (!t) return null;
          const n = open[r.slug] ?? PAGES_FIRST;
          return (
            <li key={r.slug} className="card p-4 md:p-5">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <button type="button" onClick={(e) => onOpen(t, e.currentTarget)} aria-haspopup="dialog" className="text-start font-display text-lg font-bold hover:underline" style={{ color: 'var(--accent)' }}>
                  {t.title}
                </button>
                <span className="text-xs muted">{pagesWord(r.count)}</span>
              </div>
              <ul className="space-y-1.5 text-sm leading-7">
                {r.hits.slice(0, n).map((h) => (
                  <li key={h.page}>
                    <button type="button" aria-haspopup="dialog" aria-label={`افتح صفحة ${h.page} من ${t.title}`}
                      onClick={() => t.driveUrl && openPage({ title: t.title, driveUrl: t.driveUrl, page: h.page })}
                      className="flex min-h-11 w-full items-start gap-2 rounded-lg border px-3 py-2 text-start hover:border-[var(--gold)] active:bg-[var(--bg-2)]" style={{ borderColor: 'var(--line)' }}>
                      <span className="shrink-0 font-bold gold">ص {h.page}</span>
                      <span className="flex-1 muted">{h.before}<mark className="rounded px-0.5" style={{ background: 'color-mix(in srgb, var(--gold) 35%, transparent)', color: 'inherit' }}>{h.match}</mark>{h.after}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-1.5 shrink-0 gold" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
              {r.count > n && (
                <button type="button" className="mt-2 min-h-11 text-sm font-semibold gold hover:underline" onClick={() => setOpen((o) => ({ ...o, [r.slug]: n + PAGES_STEP }))}>
                  {r.count - n > PAGES_STEP ? `عرض ${PAGES_STEP} صفحة أخرى (الباقي ${r.count - n})` : `عرض باقي الصفحات (${r.count - n})`}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {results.length > books && (
        <div className="mt-4 text-center">
          <button type="button" className="btn-ghost max-sm:w-full max-sm:justify-center" onClick={() => setBooks((x) => x + BOOKS_STEP)}>عرض المزيد من الكتب{found > shown ? ` (الباقي ${found - shown})` : ''}</button>
        </div>
      )}
      <p className="mt-4 text-xs muted">* النصوص مقروءة آلياً من صفحات الكتب، فقد تفوت بعض الكلمات أو يظهر فيها خطأ. رقم الصفحة هو رقمها في ملف الكتاب.</p>
    </div>
  );
}
