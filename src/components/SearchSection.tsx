import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { categoryById, libraryTitles, type LibraryTitle } from '../data/books';
import { bookCount } from '../data/stats';
import { normalizeArabic } from '../lib/arabic';
import { openBookFrom } from '../lib/bookLink';
import { CLOSE_SEARCH } from '../lib/back';
import { lockScroll, OPEN_SEARCH, scrollToTarget, ScrollTrigger, unlockScroll } from '../lib/scroll';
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
 * On phones it fills the screen when tapped: box at the top, results between it and the keyboard;
 * dragging the results closes the keyboard.
 */
export default function SearchSection() {
  const [q, setQ] = useState('');
  const [inside, setInside] = useState(false); // search in the books' text instead of the titles
  const [shown, setShown] = useState(PAGE);
  const secRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  /**
   * Phones: the search fills the screen while it is used, with the box at the very top.
   * The page is not scrolled at all, so there is nothing for the phone (iPhones above all) to pull back on every letter.
   */
  const [full, setFull] = useState(false);
  const isFull = useRef(false); isFull.current = full;
  const phone = () => window.matchMedia('(pointer: coarse)').matches;
  // drawn at once, before the phone looks where the box is
  const openFull = () => {
    if (isFull.current || !phone()) return;
    if (secRef.current) secRef.current.style.minHeight = `${secRef.current.offsetHeight}px`; // the page keeps its height
    flushSync(() => setFull(true));
  };
  const close = () => { input.current?.blur(); setQ(''); setInside(false); setFull(false); if (secRef.current) secRef.current.style.minHeight = ''; };

  useEffect(() => {
    // the header's search icon. Focus must happen inside the tap itself, or iPhones do not open the keyboard
    const on = () => {
      openFull();
      input.current?.focus({ preventScroll: true });
      const box = boxRef.current;
      if (!phone() && box) scrollToTarget(Math.max(0, box.getBoundingClientRect().top + window.scrollY - HEADER));
    };
    window.addEventListener(OPEN_SEARCH, on);
    window.addEventListener(CLOSE_SEARCH, close);
    return () => { window.removeEventListener(OPEN_SEARCH, on); window.removeEventListener(CLOSE_SEARCH, close); };
  }, []);

  // full screen: hold the page still, and fit the panel to the part of the screen above the keyboard
  useEffect(() => {
    const el = panel.current;
    if (!full || !el) return;
    lockScroll();
    const vv = window.visualViewport;
    const fit = () => {
      if (!vv) return;
      el.style.transform = vv.offsetTop > 0 ? `translateY(${vv.offsetTop}px)` : '';
      el.style.paddingBottom = `${Math.max(0, document.documentElement.clientHeight - vv.height)}px`;
    };
    fit();
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    return () => {
      unlockScroll();
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      el.style.transform = ''; el.style.paddingBottom = '';
    };
  }, [full]);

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
      <div ref={panel} data-search-full={full || undefined} className={full ? 'fixed inset-0 z-[60] flex flex-col px-3 pt-3' : ''} style={full ? { background: 'var(--bg)' } : undefined}>
      <h2 id="search-title" className={full ? 'sr-only' : 'mb-4 text-center font-display text-3xl font-bold'} style={{ color: 'var(--accent)' }}>ابحث عن كتاب</h2>
      <div className={full ? 'flex shrink-0 items-center gap-2' : ''}>
      {full && (
        <button type="button" aria-label="إغلاق البحث" onClick={close} className="grid h-11 w-9 shrink-0 place-items-center rounded-full gold">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      )}
      <form ref={boxRef} role="search" onSubmit={(e) => { e.preventDefault(); hideKeyboard(); }} className="relative min-w-0 flex-1">
        <svg className="pointer-events-none absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2 gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input ref={input} type="text" enterKeyHint="search" autoComplete="off" value={q} onFocus={openFull}
          onMouseDown={(e) => { if (!full && phone()) { e.preventDefault(); openFull(); input.current?.focus({ preventScroll: true }); } }} onChange={(e) => change(e.target.value)}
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
      </div>

      <div data-lenis-prevent={full || undefined} className={full ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6' : ''}>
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
      </div>
      </div>
    </section>
  );
}
