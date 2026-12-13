import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { quotes } from '../data/quotes';
import { pushBook } from '../lib/bookLink';

/** A different passage on each visit (never the same one twice in a row). */
function firstIndex() {
  let last = -1;
  try { last = Number(localStorage.getItem('quoteLast') ?? -1); } catch { /* ignore */ }
  let i = Math.floor(Math.random() * quotes.length);
  if (i === last) i = (i + 1) % quotes.length;
  try { localStorage.setItem('quoteLast', String(i)); } catch { /* ignore */ }
  return i;
}

/** «فائدة»: a short passage from one of his books, with the book and page. */
export default function DailyQuote() {
  const [i, setI] = useState(firstIndex);
  const q = quotes[i];
  const open = () => {
    pushBook(q.book.slug);
    window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
  };

  return (
    <section aria-labelledby="quote-title" className="section">
      <div className="card relative mx-auto max-w-3xl overflow-hidden px-6 py-8 text-center md:px-12 md:py-10"
        style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--gold) 10%, var(--card)), var(--card))' }}>
        <span aria-hidden="true" className="pointer-events-none absolute -top-6 start-4 font-display text-[120px] leading-none gold opacity-20">”</span>
        <h2 id="quote-title" className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1 font-display text-sm gold" style={{ borderColor: 'color-mix(in srgb, var(--gold) 45%, transparent)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z" /></svg>
          فائدة
        </h2>
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <blockquote className="text-xl font-semibold leading-[2.1] md:text-2xl md:leading-[2.2]" style={{ color: 'var(--accent)' }}>
              «{q.text}»
            </blockquote>
            <figcaption className="mt-5 text-sm muted">
              من كتاب <button type="button" onClick={open} aria-haspopup="dialog" className="font-bold gold hover:underline">«{q.book.title}»</button>، ص {q.page}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        <button type="button" onClick={() => setI((n) => (n + 1) % quotes.length)} className="btn-ghost mt-6 px-4 py-1.5 text-sm">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" /></svg>
          فائدة أخرى
        </button>
      </div>
    </section>
  );
}
