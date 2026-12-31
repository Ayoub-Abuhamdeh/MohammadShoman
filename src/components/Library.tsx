import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { bookBySlug, categories, categoryById, libraryTitles, type CategoryId, type LibraryTitle } from '../data/books';
import { useReducedMotion } from '../lib/hooks';
import BookCover from './BookCover';
import BookModal from './BookModal';
import BookOpener, { type OpenFrom } from './BookOpener';
import { closeBook, OPEN_BOOK, pushBook, replaceBook, useBookRoute, type OpenBookDetail } from '../lib/bookLink';
import { STATUS_TEXT, useReadingList } from '../lib/readingList';
import PrintList, { usePrintList } from './PrintList';
import { bookCount } from '../data/stats';
import SectionIcon from './SectionIcon';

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

/** The list shows 10 at a time on phones and 40 at a time on bigger screens. */
const PAGE_PHONE = 10, PAGE_WIDE = 40;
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
  const { printing, print } = usePrintList();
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
  useBookRoute((k) => bookBySlug(k) ?? null, (t) => {
    if (!t) { setModal(null); return; }
    setOpening(null); setHandoff(false); setModal(t);
  });
  // other parts of the page (reading paths, books per year, فائدة) open their books here, with the same animation
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const on = (e: Event) => {
      const { slug, rect } = (e as CustomEvent<OpenBookDetail>).detail;
      const t = bookBySlug(slug);
      if (t) openRef.current(t, rect);
    };
    window.addEventListener(OPEN_BOOK, on);
    return () => window.removeEventListener(OPEN_BOOK, on);
  }, []);
  const saved = useReadingList();
  const savedCount = libraryTitles.filter((t) => saved[t.slug]).length;
  const [mine, setMine] = useState(false); // «قائمتي»: only the books this visitor marked
  const list = useMemo(
    () => libraryTitles.filter((t) => (filter === 'all' || t.category === filter) && (!mine || !!saved[t.slug])),
    [filter, mine, saved],
  );
  const mobile = useIsMobile();
  const page = mobile ? PAGE_PHONE : PAGE_WIDE;
  const [shown, setShown] = useState(page);
  useEffect(() => setShown(page), [filter, page, mine]); // a new category starts again from the first page
  const visible = list.slice(0, shown);
  const left = list.length - visible.length;

  return (
    <section id="library" aria-labelledby="library-title" className="section scroll-mt-4 pt-0">
      <h3 id="library-title" className="mb-2 flex items-center gap-2.5 font-display text-2xl font-bold gold"><SectionIcon id="library" />المكتبة الكاملة</h3>
      <p className="mb-6 muted">{bookCount} كتابًا من كتب محمد شومان الرملي. اضغط على أي كتاب لفتحه وعرض رابط قراءته وتحميله.</p>

      <div className="card mb-8 p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="chip inline-flex items-center gap-1.5" aria-pressed={mine} onClick={() => setMine((m) => !m)}
            title="الكتب التي علّمتها، محفوظة في متصفحك فقط">
            <svg width="14" height="14" viewBox="0 0 24 24" fill={mine ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
            قائمتي ({savedCount})
          </button>
          {(mine || filter !== 'all') && <p className="text-sm muted" aria-live="polite">النتائج: {list.length}</p>}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--line)' }} role="group" aria-label="تصفية حسب التصنيف">
          <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>الكل</button>
          {categories.map((c) => (
            <button key={c.id} className="chip" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.label}</button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs muted">* التصنيف مبني على العنوان فقط، وليس من المصدر.</p>
          <button type="button" onClick={print} className="btn-ghost px-4 py-1.5 text-sm" title="قائمة بكل الكتب مرتبة بالموضوع، للطباعة أو الحفظ PDF">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z" /></svg>
            طباعة القائمة / حفظ PDF
          </button>
        </div>
      </div>
      <motion.ul layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence mode="popLayout">
          {visible.map((t) => {
            const c = categoryById(t.category);
            return (
              <motion.li layout key={t.slug} className="relative" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }}>
                {saved[t.slug] && (
                  <span className="pointer-events-none absolute start-1.5 top-1.5 z-10 grid h-7 w-7 place-items-center rounded-full shadow-md"
                    style={{ background: 'var(--gold)', color: '#1B1B1B' }} title={STATUS_TEXT[saved[t.slug]]}>
                    <span className="sr-only">{STATUS_TEXT[saved[t.slug]]}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={saved[t.slug] === 'later' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      {saved[t.slug] === 'later' ? <path d="M6 3h12v18l-6-4-6 4z" /> : <path d="M5 13l4 4L19 7" />}
                    </svg>
                  </span>
                )}
                <TiltCard onOpen={(r) => open(t, r)} label={`افتح كتاب ${t.title}${saved[t.slug] ? ` (${STATUS_TEXT[saved[t.slug]]})` : ''}`}>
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
          <button type="button" className="btn-ghost" onClick={() => setShown((n) => n + page)}>
            عرض المزيد
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          <p className="text-xs muted" aria-live="polite">معروض {visible.length} من {list.length}</p>
        </div>
      )}
      {list.length === 0 && (
        <p className="py-10 text-center leading-8 muted">
          {mine && !savedCount
            ? 'قائمتك فارغة. افتح أي كتاب واضغط «أقرؤه لاحقًا» أو «قرأته»، وتُحفظ في متصفحك فقط.'
            : 'لا توجد نتائج.'}
        </p>
      )}
      {printing && <PrintList />}
      {opening && <BookOpener from={opening} onOpened={opened} onDone={landed} />}
      <BookModal book={modal} onClose={close} handoff={handoff} items={list} onNavigate={(b) => { setModal(b as LibraryTitle); replaceBook((b as LibraryTitle).slug); }} />
    </section>
  );
}
