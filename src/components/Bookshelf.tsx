import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { featuredBooks, categoryById } from '../data/books';
import { hasWebGL, useInView, useReducedMotion } from '../lib/hooks';
import BookModal from './BookModal';
import { closeBook, pushBook, replaceBook, useBookRoute } from '../lib/bookLink';
import BookCover from './BookCover';
import { SectionTitle } from './Ornaments';

const BookshelfCanvas = lazy(() => import('./BookshelfCanvas'));

function FeaturedGrid2D({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
      {featuredBooks.map((b) => (
        <li key={b.id}>
          <button onClick={() => onOpen(b.id)} aria-label={`افتح تفاصيل كتاب ${b.title}`}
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
  // build it when the browser is idle, not in the middle of a scroll
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!near || ready) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 }); return () => w.cancelIdleCallback?.(id); }
    const t = setTimeout(() => setReady(true), 300); return () => clearTimeout(t);
  }, [near, ready]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [modalId, setModalId] = useState<string | null>(null);

  const select = useCallback((id: string) => {
    if (use3D) { setSelected(id); setModalId(null); } else { setModalId(id); pushBook(id); }
  }, [use3D]);
  const onOpened = useCallback((id: string) => { setModalId(id); pushBook(id); }, []);
  const close = useCallback(() => { setModalId(null); setSelected(null); closeBook(); }, []);
  // a shared link (#book=<id>) opens its book; the back button closes it
  useBookRoute((k) => featuredBooks.find((b) => b.id === k) ?? null, (b) => {
    setModalId(b?.id ?? null);
    if (!b) setSelected(null);
  });

  const book = featuredBooks.find((b) => b.id === modalId) ?? null;

  return (
    <section ref={secRef} id="bookshelf" aria-labelledby="shelf-title" className="section">
      <SectionTitle id="shelf-title" title="المكتبة"
        sub={<>كتب مختارة ذات بيانات كاملة. {use3D ? 'مرّر المؤشر على كتاب ثم اضغط لفتحه.' : 'اضغط على كتاب لعرض تفاصيله.'}</>} />

      <h3 className="mb-4 font-display text-2xl font-bold gold">كتب مختارة</h3>
      {use3D ? (
        <div>
          <div ref={ref} className="relative h-[460px] overflow-hidden rounded-2xl border md:h-[560px]" style={{ borderColor: 'var(--line)', background: '#101b16' }}>
            {ready ? (
              <Suspense fallback={<div className="grid h-full place-items-center text-ivory/70">جارٍ تحميل الرف…</div>}>
                <BookshelfCanvas active={onScreen || !!selected} hoveredId={hovered} selectedId={selected} onHover={setHovered} onSelect={select} onOpened={onOpened} />
              </Suspense>
            ) : <div className="grid h-full place-items-center text-ivory/70">…</div>}
            {selected && !modalId && (
              <button onClick={close} className="absolute end-4 top-4 rounded-full bg-black/40 px-3 py-1 text-sm text-ivory">✕ رجوع</button>
            )}
          </div>
          {/* keyboard access to the 3D books */}
          <div className="mt-4 flex flex-wrap gap-2" aria-label="اختر كتاباً من الرف">
            {featuredBooks.map((b) => (
              <motion.button key={b.id} whileHover={{ y: -2 }}
                onFocus={() => setHovered(b.id)} onBlur={() => setHovered(null)}
                onMouseEnter={() => setHovered(b.id)} onMouseLeave={() => setHovered(null)}
                onClick={() => select(b.id)}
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
      <BookModal book={book} onClose={close} items={featuredBooks}
        onNavigate={(b) => { const id = (b as typeof featuredBooks[number]).id; setModalId(id); replaceBook(id); if (use3D) setSelected(id); }} />
    </section>
  );
}
