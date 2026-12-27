import { useRef, useState } from 'react';
import { quotes } from '../data/quotes';
import QuoteActions from './QuoteActions';
import { openBookFrom } from '../lib/bookLink';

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
  const go = (d: number) => setI((n) => (n + d + quotes.length) % quotes.length);
  /** Any other فائدة, picked at random. */
  const random = () => setI((n) => { const r = Math.floor(Math.random() * (quotes.length - 1)); return r >= n ? r + 1 : r; });
  // swipe left/right on phones
  const x0 = useRef<number | null>(null);
  const open = (e: React.MouseEvent<HTMLButtonElement>) => openBookFrom(q.book.slug, e.currentTarget);

  return (
    <section aria-labelledby="quote-title" className="section !pb-10 !pt-4 md:!pb-14">
      <div onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (x0.current === null) return; const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1); x0.current = null; }}
        className="card relative mx-auto max-w-3xl overflow-hidden px-5 py-6 text-center md:px-12 md:py-10"
        style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--gold) 10%, var(--card)), var(--card))' }}>
        <span aria-hidden="true" className="pointer-events-none absolute -top-6 start-4 font-display text-[120px] leading-none gold opacity-20">”</span>
        <h2 id="quote-title" className="mb-3 inline-flex items-center gap-2 rounded-full border px-4 py-1 font-display text-sm gold" style={{ borderColor: 'color-mix(in srgb, var(--gold) 45%, transparent)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z" /></svg>
          فائدة
        </h2>
        {/* Every passage sits in the same grid cell, so the box always has the height of the longest one and never jumps. */}
        <div className="grid" aria-live="polite">
          {quotes.map((x, k) => (
            <figure key={k} aria-hidden={k !== i}
              className={`flex flex-col justify-center transition-[opacity,transform] duration-300 [grid-area:1/1] ${k === i ? 'opacity-100' : 'invisible translate-y-2 opacity-0'}`}>
              <blockquote className="text-lg font-semibold leading-[2] md:text-2xl md:leading-[2.2]" style={{ color: 'var(--accent)' }}>
                «{x.text}»
              </blockquote>
              <figcaption className="mt-5 text-sm muted">
                من كتاب <button type="button" onClick={open} aria-haspopup="dialog" className="font-bold gold hover:underline">«{x.book.title}»</button>، ص {x.page}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-5"><QuoteActions q={q} /></div>
        <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="الفائدة السابقة" className="btn-ghost h-9 w-9 shrink-0 justify-center rounded-full" style={{ padding: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <span className="min-w-[4.5rem] text-center text-sm tabular-nums muted" aria-label={`الفائدة ${i + 1} من ${quotes.length}`}>
            <span className="font-bold gold">{i + 1}</span> / {quotes.length}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="الفائدة التالية" className="btn-ghost h-9 w-9 shrink-0 justify-center rounded-full" style={{ padding: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" onClick={random} aria-label="فائدة عشوائية" title="فائدة عشوائية" className="btn-ghost ms-1 h-9 w-9 shrink-0 justify-center rounded-full gold" style={{ padding: 0 }}>
            {/* shuffle */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
