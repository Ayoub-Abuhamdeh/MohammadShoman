import { useEffect, useState } from 'react';
import { bookCount } from '../data/stats';
import { createPortal } from 'react-dom';
import { categories, libraryTitles } from '../data/books';
import { profile } from '../data/profile';

/**
 * «طباعة القائمة»: a clean list of every book, by topic, for printing or "Save as PDF".
 * The sheet is drawn only while printing (html.printing-list), so the page itself never shows it.
 */
const SITE = 'ayoub-abuhamdeh.github.io/MohammadShoman';

export function usePrintList() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const html = document.documentElement;
    html.classList.add('printing-list');
    const done = () => { html.classList.remove('printing-list'); setOn(false); };
    window.addEventListener('afterprint', done, { once: true });
    // wait one frame so the sheet is on the page before the print window opens
    const id = requestAnimationFrame(() => setTimeout(() => window.print(), 50));
    return () => { cancelAnimationFrame(id); window.removeEventListener('afterprint', done); html.classList.remove('printing-list'); };
  }, [on]);
  return { printing: on, print: () => setOn(true) };
}

export default function PrintList() {
  let n = 0;
  return createPortal(
    <div id="print-list" dir="rtl" lang="ar">
      <header className="pl-head">
        <h1>مؤلفات الشيخ {profile.name}</h1>
        <p>{bookCount} كتاباً، مرتبة بحسب الموضوع. التصنيف مبني على العناوين.</p>
      </header>
      {categories.map((c) => {
        const books = libraryTitles.filter((t) => t.category === c.id);
        if (!books.length) return null;
        return (
          <section key={c.id} className="pl-cat">
            <h2>{c.label} <span>({books.length})</span></h2>
            <ol start={n + 1}>
              {books.map((t) => {
                n++;
                return (
                  <li key={t.slug}>
                    {t.title}
                    {t.pages ? <span className="pl-pages"> — {t.pages} صفحة</span> : null}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <footer className="pl-foot">لقراءة الكتب وتحميلها: {SITE}</footer>
    </div>,
    document.body,
  );
}
