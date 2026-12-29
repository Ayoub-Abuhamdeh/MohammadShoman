import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { featuredBooks, categoryById } from '../data/books';
import { hasWebGL, useInView, useReducedMotion } from '../lib/hooks';
import BookModal from './BookModal';
import BookOpener, { type OpenFrom } from './BookOpener';
import { bookRect, closeBook, pushBook, replaceBook, useBookRoute } from '../lib/bookLink';
import BookCover from './BookCover';
import { SectionTitle } from './Ornaments';
import { INTRO_DONE } from './IntroLoader';
import SectionIcon from './SectionIcon';

const BookshelfCanvas = lazy(() => import('./BookshelfCanvas'));

function FeaturedGrid2D({ onOpen }: { onOpen: (id: string, rect?: DOMRect) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
      {featuredBooks.map((b) => (
        <li key={b.id}>
          <button onClick={(e) => onOpen(b.id, e.currentTarget.getBoundingClientRect())} aria-label={`افتح تفاصيل كتاب ${b.title}`}
            className="block w-full transition-transform duration-300 hover:-translate-y-2 hover:rotate-[-1.5deg]">
            <BookCover title={b.title} color={b.color} category={categoryById(b.category).label} image={b.coverImage} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function Bookshelf() {
  const reduce = useReducedMotion();
  const webgl = useMemo(() => hasWebGL(), []);
  const use3D = webgl && !reduce;
  const [ref, near] = useInView<HTMLDivElement>('600px');
  // draw the 3D shelf only while it is on screen (it is heavy on phones and slowed scrolling everywhere below it)
  const [secRef, onScreen] = useInView<HTMLElement>('150px', false);
  // the shelf is the first section: do not build it while the opening screen is still playing
  const [introDone, setIntroDone] = useState(() => !!(window as Window & { __introDone?: boolean }).__introDone);
  useEffect(() => {
    if (introDone) return;
    const on = () => setIntroDone(true);
    if ((window as Window & { __introDone?: boolean }).__introDone) { on(); return; }
    window.addEventListener(INTRO_DONE, on, { once: true });
    return () => window.removeEventListener(INTRO_DONE, on);
  }, [introDone]);
  // build it when the browser is idle, not in the middle of a scroll
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!near || !introDone || ready) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 }); return () => w.cancelIdleCallback?.(id); }
    const t = setTimeout(() => setReady(true), 300); return () => clearTimeout(t);
  }, [near, introDone, ready]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [modalId, setModalId] = useState<string | null>(null);
  // the same "open book" moment as the full list: the book lifts, opens, then flies into the popup
  const [opening, setOpening] = useState<(OpenFrom & { id: string }) | null>(null);
  const [handoff, setHandoff] = useState(false);
  const lastTap = useRef<{ x: number; y: number } | null>(null); // where the 3D shelf was tapped

  const select = useCallback((id: string, rect?: DOMRect) => {
    const b = featuredBooks.find((x) => x.id === id);
    if (!b) return;
    if (reduce) { setModalId(id); pushBook(id); return; }
    let r = rect;
    if (!r && lastTap.current) r = new DOMRect(lastTap.current.x - 30, lastTap.current.y - 40, 60, 80);
    if (!r) r = new DOMRect(window.innerWidth / 2 - 30, window.innerHeight / 2 - 40, 60, 80);
    setOpening({ rect: r, title: b.title, color: b.color, cover: b.coverImage, id });
  }, [reduce]);
  const opened = useCallback(() => {
    setOpening((o) => { if (o) { setModalId(o.id); setHandoff(true); pushBook(o.id); } return o; });
  }, []);
  const landed = useCallback(() => { setHandoff(false); setOpening(null); }, []);
  const close = useCallback(() => { setModalId(null); closeBook(); }, []);
  // a shared link (#book=<id>) opens its book; the back button closes it
  useBookRoute((k) => featuredBooks.find((b) => b.id === k) ?? null, (b) => {
    if (b) { setOpening(null); setHandoff(false); }
    setModalId(b?.id ?? null);
  });

  const book = featuredBooks.find((b) => b.id === modalId) ?? null;

  return (
    <section ref={secRef} id="bookshelf" aria-labelledby="shelf-title" className="section !pt-8 md:!pt-12">
      <SectionTitle id="shelf-title" title="المكتبة" icon="library"
        sub={<>كتب مختارة ذات بيانات كاملة. {use3D ? 'مرّر المؤشر على كتاب ثم اضغط لفتحه.' : 'اضغط على كتاب لعرض تفاصيله.'}</>} />

      <h3 id="featured" className="mb-4 flex scroll-mt-20 items-center gap-2.5 font-display text-2xl font-bold gold"><SectionIcon id="featured" />كتب مختارة</h3>
      {use3D ? (
        <div>
          <div ref={ref} onPointerDown={(e) => { lastTap.current = { x: e.clientX, y: e.clientY }; }} className="relative h-[460px] overflow-hidden rounded-2xl border md:h-[560px]" style={{ borderColor: 'var(--line)', background: '#101b16' }}>
            {ready ? (
              <Suspense fallback={<div className="grid h-full place-items-center text-ivory/70">جارٍ تحميل الرف…</div>}>
                <BookshelfCanvas active={onScreen} hoveredId={hovered} selectedId={null} onHover={setHovered} onSelect={(id) => select(id)} onOpened={() => {}} />
              </Suspense>
            ) : <div className="grid h-full place-items-center text-ivory/70">…</div>}
          </div>
          {/* keyboard access to the 3D books */}
          <div className="mt-4 flex flex-wrap gap-2" aria-label="اختر كتاباً من الرف">
            {featuredBooks.map((b) => (
              <motion.button key={b.id} whileHover={{ y: -2 }}
                onFocus={() => setHovered(b.id)} onBlur={() => setHovered(null)}
                onMouseEnter={() => setHovered(b.id)} onMouseLeave={() => setHovered(null)}
                onClick={(e) => select(b.id, bookRect(e.currentTarget))}
                aria-label={`افتح كتاب ${b.title}`}
                className="chip max-w-[18rem] truncate text-start" aria-pressed={hovered === b.id}>
                {b.title}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <FeaturedGrid2D onOpen={select} />
      )}
      {opening && <BookOpener from={opening} onOpened={opened} onDone={landed} />}
      <BookModal book={book} onClose={close} items={featuredBooks} handoff={handoff}
        onNavigate={(b) => { const id = (b as typeof featuredBooks[number]).id; setModalId(id); replaceBook(id); }} />
    </section>
  );
}
