import { useRef, useState } from 'react';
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
  const go = (d: number) => setI((n) => (n + d + quotes.length) % quotes.length);
  // swipe left/right on phones
  const x0 = useRef<number | null>(null);
  const open = () => {
    pushBook(q.book.slug);
    window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
  };

  return (
    <section aria-labelledby="quote-title" className="section">
      <div onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (x0.current === null) return; const dx = e.changedTouches[0].clientX - x0.current; if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1); x0.current = null; }}
        className="card relative mx-auto max-w-3xl overflow-hidden px-6 py-8 text-center md:px-12 md:py-10"
        style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--gold) 10%, var(--card)), var(--card))' }}>
        <span aria-hidden="true" className="pointer-events-none absolute -top-6 start-4 font-display text-[120px] leading-none gold opacity-20">”</span>
        <h2 id="quote-title" className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1 font-display text-sm gold" style={{ borderColor: 'color-mix(in srgb, var(--gold) 45%, transparent)' }}>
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
        <div className="mt-6 flex items-center justify-center gap-2 sm:gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="الفائدة السابقة" className="btn-ghost h-9 w-9 shrink-0 justify-center rounded-full" style={{ padding: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <div className="flex items-center gap-1.5" aria-label={`الفائدة ${i + 1} من ${quotes.length}`} role="img">
            {quotes.map((_, k) => (
              <span key={k} className="h-1.5 rounded-full transition-all duration-300" style={{ width: k === i ? 18 : 6, background: k === i ? 'var(--gold)' : 'color-mix(in srgb, var(--gold) 35%, transparent)' }} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} className="btn-ghost shrink-0 whitespace-nowrap px-3 py-1.5 text-sm">
            فائدة أخرى
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
