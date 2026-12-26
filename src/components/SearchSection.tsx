import { useEffect, useMemo, useRef, useState } from 'react';
import { categoryById, libraryTitles, type LibraryTitle } from '../data/books';
import { bookCount } from '../data/stats';
import { normalizeArabic } from '../lib/arabic';
import { openBookFrom } from '../lib/bookLink';
import { CLOSE_SEARCH } from '../lib/back';
import { OPEN_SEARCH, scrollToTarget, ScrollTrigger } from '../lib/scroll';
import TextSearch from './TextSearch';

const PAGE = 8;
/** Room left above the search box for the fixed header. */
const HEADER = 76;
const index = libraryTitles.map((t) => ({ t, n: normalizeArabic(t.title) }));

function Thumb({ t }: { t: LibraryTitle }) {
  const [bad, setBad] = useState(false);
  return (
    <span className="block h-11 w-8 sm:h-14 sm:w-10 shrink-0 overflow-hidden rounded" style={{ background: categoryById(t.category).color }}>
      {t.cover && !bad && <img src={t.cover} alt="" loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover" />}
    </span>
  );
}

/**
 * «ابحث عن كتاب»: one box, results right under it.
 * On phones the box moves to the top of the screen when it is tapped, so the results show above the keyboard;
 * dragging the results closes the keyboard.
 */
export default function SearchSection() {
  const [q, setQ] = useState('');
  const [inside, setInside] = useState(false); // search in the books' text instead of the titles
  const [shown, setShown] = useState(PAGE);
  const secRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  const toTop = () => {
    const box = boxRef.current;
    if (box) scrollToTarget(Math.max(0, box.getBoundingClientRect().top + window.scrollY - HEADER));
  };
  /**
   * The browser itself scrolls the box to just above the keyboard (when the keyboard finishes opening, and again on typing),
   * which hides the results. Bring the box back to the top of the part of the screen that is really visible.
   */
  const settle = () => {
    const box = boxRef.current;
    if (!box || document.activeElement !== input.current || !window.matchMedia('(pointer: coarse)').matches) return;
    const d = box.getBoundingClientRect().top - (window.visualViewport?.offsetTop ?? 0) - HEADER;
    if (Math.abs(d) > 6) scrollToTarget(Math.max(0, window.scrollY + d), true);
  };
  const settleSoon = (...delays: number[]) => {
    timers.current.forEach(clearTimeout);
    timers.current = delays.map((ms) => window.setTimeout(settle, ms));
  };
  const onFocus = () => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    settleSoon(60, 350, 700, 1100); // keyboards open at different speeds
  };
  useEffect(() => {
    // the header's search icon. Focus must happen inside the tap itself, or iPhones do not open the keyboard
    const on = () => { input.current?.focus({ preventScroll: true }); toTop(); };
    const off = () => { input.current?.blur(); setQ(''); setInside(false); };
    window.addEventListener(OPEN_SEARCH, on);
    window.addEventListener(CLOSE_SEARCH, off);
    return () => { window.removeEventListener(OPEN_SEARCH, on); window.removeEventListener(CLOSE_SEARCH, off); timers.current.forEach(clearTimeout); };
  }, []);

  // the keyboard opened or changed height
  useEffect(() => {
    const vv = window.visualViewport;
    const on = () => { if (document.activeElement === input.current) settleSoon(80, 350); };
    vv?.addEventListener('resize', on);
    return () => vv?.removeEventListener('resize', on);
  }, []);
  // every new set of results
  useEffect(() => { if (q) settleSoon(0, 150, 400); }, [q]);

  // results push the page down: the pinned timeline below must measure its place again
  useEffect(() => {
    let id = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(id);
      id = window.setTimeout(() => { if (ScrollTrigger.getAll().length) ScrollTrigger.refresh(); }, 200);
    });
    ro.observe(secRef.current!);
    return () => { ro.disconnect(); clearTimeout(id); };
  }, []);

  const nq = normalizeArabic(q);
  const list = useMemo(() => {
    const words = nq.split(/\s+/).filter(Boolean);
    return words.length ? index.filter((x) => words.every((w) => x.n.includes(w))).map((x) => x.t) : [];
  }, [nq]);
  const change = (v: string) => { setQ(v); setShown(PAGE); if (!v.trim()) setInside(false); };
  const hideKeyboard = () => { if (document.activeElement === input.current) input.current?.blur(); };

  return (
    <section ref={secRef} id="search" aria-labelledby="search-title" className="relative mx-auto max-w-3xl px-5 pb-10 pt-6">
      <h2 id="search-title" className="mb-4 text-center font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>ابحث عن كتاب</h2>
      <form ref={boxRef} role="search" onSubmit={(e) => { e.preventDefault(); hideKeyboard(); }} className="relative">
        <svg className="pointer-events-none absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2 gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input ref={input} type="text" enterKeyHint="search" autoComplete="off" value={q} onFocus={onFocus} onChange={(e) => change(e.target.value)}
          aria-label="ابحث عن كتاب" placeholder="اكتب اسم الكتاب…"
          className="w-full rounded-full border-2 py-2.5 pe-14 ps-14 text-lg outline-none focus-visible:!rounded-full focus-visible:!outline-none sm:py-3.5 focus:border-[var(--gold)]"
          style={{ background: 'var(--card)', borderColor: 'var(--line)' }} />
        {q && (
          <button type="button" aria-label="امسح البحث" onClick={() => { change(''); input.current?.focus({ preventScroll: true }); }}
            className="absolute end-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full muted">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        )}
      </form>

      {!nq ? (
        <p className="mt-3 text-center text-sm muted">{bookCount} كتاباً. اكتب أي كلمة من العنوان.</p>
      ) : (
        <div className="mt-3" onTouchMove={hideKeyboard}>
          {inside ? (
            <>
              <button type="button" className="mb-3 text-sm font-semibold gold hover:underline" onClick={() => setInside(false)}>رجوع إلى أسماء الكتب</button>
              <TextSearch q={q} onOpen={(t, el) => openBookFrom(t.slug, el)} />
            </>
          ) : (
            <>
              <p className="mb-1 px-2 text-sm muted" aria-live="polite">{list.length ? `النتائج: ${list.length}` : 'لا يوجد كتاب بهذا الاسم.'}</p>
              {list.length > 0 && (
                <ul className="card divide-y divide-[var(--line)] overflow-hidden">
                  {list.slice(0, shown).map((t) => (
                    <li key={t.slug}>
                      <button type="button" aria-haspopup="dialog" onClick={(e) => { hideKeyboard(); openBookFrom(t.slug, e.currentTarget.firstElementChild ?? e.currentTarget); }}
                        className="flex w-full items-center gap-3 min-h-[56px] px-3 py-1.5 text-start active:bg-[var(--bg-2)] hover:bg-[var(--bg-2)]">
                        <Thumb t={t} />
                        <span className="flex-1 font-display line-clamp-2 text-base font-bold leading-6">{t.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {list.length > shown && <button type="button" className="btn-ghost max-sm:w-full max-sm:justify-center" onClick={() => setShown((n) => n + PAGE)}>عرض المزيد</button>}
                {nq.length >= 2 && <button type="button" className="btn-ghost max-sm:w-full max-sm:justify-center" onClick={() => { hideKeyboard(); setInside(true); }}>ابحث عن «{q.trim()}» داخل نصوص الكتب</button>}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
