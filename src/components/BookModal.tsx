import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categoryById, featuredBooks, type FeaturedBook, type LibraryTitle } from '../data/books';
import { sourceById, sourceHref } from '../data/sources';
import { lockScroll, unlockScroll } from '../lib/scroll';
import BookCover from './BookCover';

const NA = 'غير مذكور';

/** A book from the shelf (full details) or from the full list (title, cover, Noor link). */
export type ModalBook = FeaturedBook | LibraryTitle;
const isFeatured = (b: ModalBook): b is FeaturedBook => 'id' in b;

/** If a list title is also a featured book, show the featured book's full details. */
export function resolveBook(b: ModalBook): ModalBook {
  if (isFeatured(b)) return b;
  return featuredBooks.find((f) => f.title === b.title || f.downloadUrl === b.noorUrl) ?? b;
}

export default function BookModal({ book, onClose }: { book: ModalBook | null; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  const open = !!book;

  useEffect(() => {
    if (!open) return;
    lockScroll();
    prevFocus.current = document.activeElement as HTMLElement;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { unlockScroll(); window.removeEventListener('keydown', onKey); prevFocus.current?.focus?.(); };
  }, [open, onClose]);

  const b = book ? resolveBook(book) : null;
  const featured = b && isFeatured(b) ? b : null;
  const listed = b && !isFeatured(b) ? b : null;
  const color = featured ? featured.color : listed ? categoryById(listed.category).color : '';
  const cover = featured ? featured.coverImage : listed?.cover;

  return (
    <AnimatePresence>
      {b && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center overscroll-contain bg-black/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="book-title" data-lenis-prevent
            className="card relative max-h-[90vh] w-full max-w-xl overflow-y-auto overscroll-contain p-6 shadow-2xl md:p-8"
            initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}>
            <button ref={closeBtn} onClick={onClose} aria-label="إغلاق" className="absolute end-4 top-4 grid h-9 w-9 place-items-center rounded-full border text-lg" style={{ borderColor: 'var(--line)' }}>✕</button>
            <motion.div initial={{ rotateY: -70, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}
              className="float-start me-5 mb-3 w-28 sm:w-36" style={{ transformOrigin: 'right center', perspective: 800 }}>
              <BookCover title={b.title} color={color} image={cover} size="sm" />
            </motion.div>
            <span className="inline-block rounded-full px-3 py-0.5 text-xs text-ivory" style={{ background: color }}>
              {categoryById(b.category).label}
            </span>
            <h3 id="book-title" className="mt-3 font-display text-2xl font-bold md:text-3xl" style={{ color: 'var(--accent)' }}>{b.title}</h3>

            {featured && (
              <>
                <p className="mt-1 text-sm muted">{featured.topic}</p>
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="muted">الناشر</dt><dd>{featured.publisher ?? NA}</dd>
                  <dt className="muted">السنة</dt><dd>{featured.year ?? NA}</dd>
                  <dt className="muted">الصفحات</dt><dd>{featured.pages ?? NA}</dd>
                </dl>
              </>
            )}
            {listed && (
              <p className="mt-3 text-sm leading-7 muted">
                من كتب الشيخ المنشورة على مكتبة نور. التصنيف مبني على العنوان فقط.
              </p>
            )}
            <div className="clear-both" />
            {featured?.note && <p className="mt-3 text-sm muted">{featured.note}</p>}
            {featured?.summary && (
              <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                <p className="mb-1 text-sm font-semibold gold">نبذة</p>
                <p className="leading-8">{featured.summary}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={sourceHref(featured ? featured.downloadUrl : listed!.noorUrl)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {featured ? 'تحميل / قراءة' : 'قراءة وتحميل على مكتبة نور'}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
              </a>
              {(featured ? featured.sourceIds : [`S${listed!.noorPage}`]).map((id) => {
                const s = sourceById(id)!;
                return (
                  <a key={id} href={sourceHref(s.url)} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
                    المصدر: {s.name}
                  </a>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
