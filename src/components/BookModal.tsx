import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categoryById, type FeaturedBook } from '../data/books';
import { sourceById, sourceHref } from '../data/sources';
import BookCover from './BookCover';

const NA = 'غير مذكور';

export default function BookModal({ book, onClose }: { book: FeaturedBook | null; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!book) return;
    prevFocus.current = document.activeElement as HTMLElement;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prevFocus.current?.focus?.(); };
  }, [book, onClose]);

  return (
    <AnimatePresence>
      {book && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="book-title"
            className="card relative max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-2xl md:p-8"
            initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}>
            <button ref={closeBtn} onClick={onClose} aria-label="إغلاق" className="absolute end-4 top-4 grid h-9 w-9 place-items-center rounded-full border text-lg" style={{ borderColor: 'var(--line)' }}>✕</button>
            <motion.div initial={{ rotateY: -70, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}
              className="float-start me-5 mb-3 w-28 sm:w-36" style={{ transformOrigin: 'right center', perspective: 800 }}>
              <BookCover title={book.title} color={book.color} image={book.coverImage} size="sm" />
            </motion.div>
            <span className="inline-block rounded-full px-3 py-0.5 text-xs text-ivory" style={{ background: book.color }}>
              {categoryById(book.category).label}
            </span>
            <h3 id="book-title" className="mt-3 font-display text-2xl font-bold md:text-3xl" style={{ color: 'var(--accent)' }}>{book.title}</h3>
            <p className="mt-1 text-sm muted">{book.topic}</p>
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="muted">الناشر</dt><dd>{book.publisher ?? NA}</dd>
              <dt className="muted">السنة</dt><dd>{book.year ?? NA}</dd>
              <dt className="muted">الصفحات</dt><dd>{book.pages ?? NA}</dd>
            </dl>
            <div className="clear-both" />
            {book.note && <p className="mt-3 text-sm muted">{book.note}</p>}
            {book.summary && (
              <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                <p className="mb-1 text-sm font-semibold gold">نبذة</p>
                <p className="leading-8">{book.summary}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={sourceHref(book.downloadUrl)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                تحميل / قراءة
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
              </a>
              {book.sourceIds.map((id) => {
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
