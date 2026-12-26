import { useEffect, useMemo, useState } from 'react';
import { libraryTitles, type LibraryTitle } from '../data/books';
import { openPage } from '../lib/pageLink';
import { loadText, search, type BookHits } from '../lib/textSearch';

type Data = Awaited<ReturnType<typeof loadText>>;
const MAX_BOOKS = 40;
/** Arabic count words: 1 صفحة واحدة, 2 صفحتان, 3–10 صفحات, 11+ صفحة. */
const pagesWord = (n: number) => (n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : n <= 10 ? n + ' صفحات' : n + ' صفحة');

/** «داخل الكتب»: results of a search in the books' text, by book, with the page and a few words around each match. */
export default function TextSearch({ q, onOpen }: { q: string; onOpen: (t: LibraryTitle, el: Element) => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);
  const [dq, setDq] = useState(q);

  useEffect(() => { loadText().then(setData, () => setError(true)); }, []);
  useEffect(() => { const t = setTimeout(() => setDq(q), 250); return () => clearTimeout(t); }, [q]);

  const results: BookHits[] = useMemo(() => (data ? search(data, dq) : []), [data, dq]);
  const bySlug = useMemo(() => new Map(libraryTitles.map((t) => [t.slug, t])), []);
  const pages = results.reduce((n, r) => n + r.count, 0);

  if (error) return <p className="py-10 text-center muted">تعذّر تحميل نصوص الكتب. تحقق من الاتصال وأعد المحاولة.</p>;
  if (!data) return <p className="py-10 text-center muted" aria-live="polite">جارٍ تحميل نصوص الكتب… (مرة واحدة فقط)</p>;
  if (dq.trim().length < 2) return <p className="py-10 text-center leading-8 muted">اكتب كلمة أو عبارة (حرفان على الأقل) للبحث داخل {data.books.length} كتاباً.</p>;
  if (!results.length) return <p className="py-10 text-center muted" aria-live="polite">لا توجد نتائج داخل الكتب.</p>;

  return (
    <div>
      <p className="mb-4 text-sm muted" aria-live="polite">
        وُجدت في {results.length} كتاباً، {pages} صفحة.{results.length > MAX_BOOKS ? ` تُعرض أول ${MAX_BOOKS} كتاباً.` : ''}
      </p>
      <ul className="space-y-4">
        {results.slice(0, MAX_BOOKS).map((r) => {
          const t = bySlug.get(r.slug);
          if (!t) return null;
          return (
            <li key={r.slug} className="card p-4 md:p-5">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <button type="button" onClick={(e) => onOpen(t, e.currentTarget)} aria-haspopup="dialog" className="text-start font-display text-lg font-bold hover:underline" style={{ color: 'var(--accent)' }}>
                  {t.title}
                </button>
                <span className="text-xs muted">{pagesWord(r.count)}</span>
              </div>
              <ul className="space-y-1.5 text-sm leading-7">
                {r.hits.map((h) => (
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
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs muted">* النصوص مقروءة آلياً من صفحات الكتب، فقد تفوت بعض الكلمات أو يظهر فيها خطأ. رقم الصفحة هو رقمها في ملف الكتاب.</p>
    </div>
  );
}
