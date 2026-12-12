import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categories, categoryById, libraryTitles, type CategoryId, type LibraryTitle } from '../data/books';
import { normalizeArabic } from '../lib/arabic';
import { useReducedMotion } from '../lib/hooks';
import BookCover from './BookCover';
import BookModal from './BookModal';
import BookOpener, { type OpenFrom } from './BookOpener';
import { closeBook, pushBook, replaceBook, useBookRoute } from '../lib/bookLink';

function TiltCard({ children, onOpen, label }: { children: React.ReactNode; onOpen: (rect: DOMRect) => void; label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const move = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateZ(6px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <button ref={ref} type="button" onMouseMove={move} onMouseLeave={leave} aria-label={label} aria-haspopup="dialog"
      onClick={(e) => { leave(); const img = e.currentTarget.firstElementChild as HTMLElement | null; onOpen((img ?? e.currentTarget).getBoundingClientRect()); }}
      className="block w-full text-start transition-transform duration-200 will-change-transform [transform-style:preserve-3d]">
      {children}
    </button>
  );
}

/** Phones show the list 10 at a time. */
const PAGE = 10;
const MOBILE = '(max-width: 767px)';
function useIsMobile() {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(MOBILE).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

export default function Library({ filter, setFilter }: { filter: CategoryId | 'all'; setFilter: (f: CategoryId | 'all') => void }) {
  const [q, setQ] = useState('');
  const reduce = useReducedMotion();
  const [opening, setOpening] = useState<(OpenFrom & { book: LibraryTitle }) | null>(null);
  const [modal, setModal] = useState<LibraryTitle | null>(null);
  const [handoff, setHandoff] = useState(false);
  const open = (t: LibraryTitle, rect: DOMRect) => {
    if (reduce) { setModal(t); pushBook(t.slug); return; }
    setOpening({ rect, title: t.title, color: categoryById(t.category).color, cover: t.cover, book: t });
  };
  // the open book shows the popup around itself, then flies into the popup's cover spot and hands over
  const opened = useCallback(() => {
    setOpening((o) => { if (o) { setModal(o.book); setHandoff(true); pushBook(o.book.slug); } return o; });
  }, []);
  const landed = useCallback(() => { setHandoff(false); setOpening(null); }, []);
  const close = useCallback(() => { setModal(null); closeBook(); }, []);
  // a shared link (#book=<slug>) opens its book; the back button closes it
  useBookRoute((k) => libraryTitles.find((t) => t.slug === k) ?? null, (t) => {
    if (!t) { setModal(null); return; }
    setOpening(null); setHandoff(false); setModal(t);
  });
  const nq = normalizeArabic(q);
  const list = useMemo(
    () => libraryTitles.filter((t) => (filter === 'all' || t.category === filter) && (!nq || normalizeArabic(t.title).includes(nq))),
    [filter, nq],
  );
  const mobile = useIsMobile();
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [filter, nq]); // a new search or category starts again from the first 10
  const visible = mobile ? list.slice(0, shown) : list;
  const left = list.length - visible.length;

  return (
    <section id="library" aria-labelledby="library-title" className="section pt-0">
      <h3 id="library-title" className="mb-2 font-display text-2xl font-bold gold">المكتبة الكاملة</h3>
      <p className="mb-6 muted">{libraryTitles.length} إدراجاً على مكتبة نور. اضغط على أي كتاب لفتحه وعرض رابط قراءته وتحميله.</p>

      <div className="card mb-8 p-4 md:p-5">
        {/* row 1: search + result count */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">ابحث في العناوين</span>
            <svg className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في العناوين…"
              className="w-full rounded-full border py-2.5 pe-5 ps-11 outline-none focus:border-[var(--gold)]"
              style={{ background: 'var(--bg)', borderColor: 'var(--line)' }} />
          </label>
          <p className="shrink-0 text-sm muted sm:w-28 sm:text-end" aria-live="polite">{list.length} نتيجة</p>
        </div>
        {/* row 2: categories */}
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--line)' }} role="group" aria-label="تصفية حسب التصنيف">
          <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>الكل</button>
          {categories.map((c) => (
            <button key={c.id} className="chip" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.label}</button>
          ))}
        </div>
        <p className="mt-3 text-xs muted">* التصنيف مبني على العنوان فقط، وليس من المصدر.</p>
      </div>
      <motion.ul layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence mode="popLayout">
          {visible.map((t) => {
            const c = categoryById(t.category);
            return (
              <motion.li layout key={`${t.noorPage}-${t.title}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }}>
                <TiltCard onOpen={(r) => open(t, r)} label={`افتح كتاب ${t.title}`}>
                  <BookCover title={t.title} color={c.color} image={t.cover} size="sm" />
                  <span className="mt-2 flex items-center justify-between gap-2 text-[11px] muted">
                    <span className="truncate">{c.label}</span>
                    <span className="shrink-0 gold">افتح الكتاب</span>
                  </span>
                </TiltCard>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
      {left > 0 && (
        <div className="mt-8 flex flex-col items-center gap-2">
          <button type="button" className="btn-ghost" onClick={() => setShown((n) => n + PAGE)}>
            عرض المزيد
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <p className="text-xs muted" aria-live="polite">معروض {visible.length} من {list.length}</p>
        </div>
      )}
      {list.length === 0 && <p className="py-10 text-center muted">لا توجد نتائج.</p>}
      {opening && <BookOpener from={opening} onOpened={opened} onDone={landed} />}
      <BookModal book={modal} onClose={close} handoff={handoff} items={list} onNavigate={(b) => { setModal(b as LibraryTitle); replaceBook((b as LibraryTitle).slug); }} />
    </section>
  );
}
