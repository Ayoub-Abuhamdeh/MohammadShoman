import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { categoryById, featuredBooks, type FeaturedBook, type LibraryTitle } from '../data/books';
import { sourceById, sourceHref } from '../data/sources';
import { bookYear, gregorianOf } from '../data/bookYears';
import { lockScroll, unlockScroll } from '../lib/scroll';
import BookCover from './BookCover';
import { bookUrl } from '../lib/bookLink';
import { listKey, STATUS_TEXT, toggleStatus, useReadingList, type ListStatus } from '../lib/readingList';

/** "1422هـ (2001–2002م)" */
const yearText = (h: number) => { const [a, b] = gregorianOf(h); return `${h}هـ (${a}–${b}م)`; };

/** A Drive file link -> its in-page viewer (null for anything else). */
const drivePreview = (url?: string) => {
  const m = url?.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : null;
};
type Reading = { title: string; src: string; open: string };

const NA = 'غير مذكور';

/** A book from the shelf (full details) or from the full list (title, cover, Noor link). */
export type ModalBook = FeaturedBook | LibraryTitle;
const isFeatured = (b: ModalBook): b is FeaturedBook => 'id' in b;

/** If a list title is also a featured book, show the featured book's full details. */
export function resolveBook(b: ModalBook): ModalBook {
  if (isFeatured(b)) return b;
  return featuredBooks.find((f) => f.title === b.title || (!!b.noorUrl && f.downloadUrl === b.noorUrl)) ?? b;
}

/**
 * items + onNavigate turn on previous / next: buttons, arrow keys and swipe.
 * RTL: "next" is on the left. Arrow-left or a swipe to the right goes to the next book, like turning an Arabic book's page.
 */
export default function BookModal({ book, onClose, items, onNavigate, handoff = false }: {
  book: ModalBook | null; onClose: () => void; items?: ModalBook[]; onNavigate?: (b: ModalBook) => void;
  /** true while the opening book is still flying into the cover spot: keep that spot empty and the card still */
  handoff?: boolean;
}) {
  const arrived = useRef(false); // the popup was opened by the flying book (no own cover/card entrance)
  if (!book) arrived.current = false; else if (handoff) arrived.current = true;
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  const open = !!book;
  const [dir, setDir] = useState(1);
  const idx = book && items ? items.indexOf(book) : -1;
  const total = items?.length ?? 0;
  const canNav = !!onNavigate && idx >= 0 && total > 1;
  const go = (step: 1 | -1) => {
    if (!canNav) return;
    const n = idx + step;
    if (n < 0 || n >= total) return;
    setDir(step);
    onNavigate!(items![n]);
  };
  const goRef = useRef(go); goRef.current = go;
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    prevFocus.current = document.activeElement as HTMLElement;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (readingRef.current) {
        // the reader is on top: Esc closes it, Tab stays inside it, arrows do nothing
        if (e.key === 'Escape') closeReaderRef.current();
        else if (e.key === 'Tab') {
          const r = readerRef.current; if (!r) return;
          const items = Array.from(r.querySelectorAll<HTMLElement>('a[href], button, iframe'));
          const first = items[0], last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          else if (!r.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      if (e.key === 'Tab') {
        // keep keyboard focus inside the popup until it closes
        const d = dialogRef.current; if (!d) return;
        const items = Array.from(d.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        const inside = d.contains(document.activeElement);
        if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
      }
      else if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goRef.current(1);
      else if (e.key === 'ArrowRight') goRef.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => { unlockScroll(); window.removeEventListener('keydown', onKey); prevFocus.current?.focus?.(); };
  }, [open, onClose]);

  // «اقرأ هنا»: the Drive PDF inside the site. It gets its own history step, so the phone's back button closes it first.
  const [reading, setReading] = useState<Reading | null>(null);
  const readingRef = useRef<Reading | null>(null); readingRef.current = reading;
  const readerRef = useRef<HTMLDivElement>(null);
  const readerClose = useRef<HTMLButtonElement>(null);
  const readerFrom = useRef<HTMLElement | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const openReader = (r: Reading) => {
    readerFrom.current = document.activeElement as HTMLElement;
    setFrameReady(false);
    setReading(r);
    window.history.pushState({ ...window.history.state, reader: true }, '', window.location.href);
  };
  const closeReader = () => {
    if (window.history.state?.reader) window.history.back(); // popstate below hides it
    else setReading(null);
  };
  const closeReaderRef = useRef(closeReader); closeReaderRef.current = closeReader;
  useEffect(() => {
    const onPop = () => { if (readingRef.current && !window.history.state?.reader) setReading(null); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => { if (!book) setReading(null); }, [book]);
  useEffect(() => {
    if (reading) readerClose.current?.focus();
    else readerFrom.current?.focus?.();
  }, [reading]);

  const list = useReadingList();

  // share: the phone's own share menu where there is one, otherwise copy the link
  const [copied, setCopied] = useState(false);
  useEffect(() => setCopied(false), [book]);
  const linkKey = book ? (isFeatured(book) ? book.id : book.slug) : '';
  const share = async () => {
    if (!book) return;
    const url = bookUrl(linkKey);
    const title = `${book.title} | محمد شومان الرملي`;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }); } catch { /* closed the share menu */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); }
    catch { window.prompt('انسخ رابط الكتاب:', url); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const b = book ? resolveBook(book) : null;
  const featured = b && isFeatured(b) ? b : null;
  const listed = b && !isFeatured(b) ? b : null;
  // the year row only when the edition row does not already say it
  const ly = listed ? bookYear(listed.title) : null;
  const listedYear = ly && !listed?.edition?.includes(String(ly.hijri)) ? ly : null;
  // featured books are named without the edition note; the first edition of «الخوف من الله تعالى» is its (الطبعة 1)
  const featuredYear = featured ? bookYear(featured.title) ?? bookYear(`${featured.title} (الطبعة 1)`) : null;
  const color = featured ? featured.color : listed ? categoryById(listed.category).color : '';
  const cover = featured ? featured.coverImage : listed?.cover;
  // read on the family's Drive (clean PDF) when the book is there; Noor stays as a second link
  const drive = b?.driveUrl;
  const noor = featured ? featured.downloadUrl : listed?.noorUrl;
  const extras = b?.extras ?? [];
  const preview = drivePreview(drive);
  const key = b ? listKey(b) : '';
  const status = list[key] as ListStatus | undefined;

  // drawn on <body> so nothing on the page can sit on top of it
  return createPortal(
    <AnimatePresence>
      {b && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center overscroll-contain bg-black/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="book-title" data-lenis-prevent
            className="card relative max-h-[90vh] w-full max-w-xl overflow-y-auto overscroll-contain p-6 shadow-2xl md:p-8"
            initial={arrived.current ? { opacity: 0 } : { y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={arrived.current ? { duration: 0.3 } : { type: 'spring', damping: 24, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
            onTouchEnd={(e) => {
              const s0 = touch.current; touch.current = null; if (!s0) return;
              const t = e.changedTouches[0]; const dx = t.clientX - s0.x, dy = t.clientY - s0.y;
              if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? 1 : -1);
            }}>
            <button ref={closeBtn} onClick={onClose} aria-label="إغلاق" className="absolute end-4 top-4 grid h-9 w-9 place-items-center rounded-full border text-lg" style={{ borderColor: 'var(--line)' }}>✕</button>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div key={b.title} custom={dir}
              variants={{ enter: (d: number) => ({ x: d * -48, opacity: 0 }), center: { x: 0, opacity: 1 }, leave: (d: number) => ({ x: d * 48, opacity: 0 }) }}
              initial="enter" animate="center" exit="leave" transition={{ duration: 0.22, ease: 'easeOut' }}>
            <motion.div data-modal-cover initial={arrived.current ? false : { rotateY: -70, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}
              className="float-start me-5 mb-3 w-28 sm:w-36" style={{ transformOrigin: 'right center', perspective: 800, visibility: handoff ? 'hidden' : 'visible' }}>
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
                  <dt className="muted">السنة</dt><dd>{featured.year ?? (featuredYear ? yearText(featuredYear.hijri) : NA)}</dd>
                  <dt className="muted">الصفحات</dt><dd>{featured.pages ?? NA}</dd>
                </dl>
              </>
            )}
            {listed && (listed.pages || listed.edition || listed.publisher || listedYear) && (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {listedYear && <><dt className="muted">{listedYear.basis === 'release' ? 'سنة الطبعة الأولى' : 'سنة التأليف'}</dt><dd>{yearText(listedYear.hijri)}</dd></>}
                {listed.publisher && <><dt className="muted">الناشر</dt><dd>{listed.publisher}</dd></>}
                {listed.edition && <><dt className="muted">الطبعة</dt><dd>{listed.edition}</dd></>}
                {listed.pages && <><dt className="muted">الصفحات</dt><dd>{listed.pages} (نسخة PDF)</dd></>}
              </dl>
            )}
            {listed && (
              <p className="mt-3 text-sm leading-7 muted">
                {listed.noorUrl ? 'من كتب الشيخ المنشورة على مكتبة نور. ' : ''}التصنيف مبني على العنوان فقط.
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
            <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="قائمتي">
              <span className="me-1 text-sm muted">قائمتي:</span>
              {(['later', 'read'] as ListStatus[]).map((st) => (
                <button key={st} type="button" className="chip inline-flex items-center gap-1.5 text-sm" aria-pressed={status === st} onClick={() => toggleStatus(key, st)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={status === st ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    {st === 'later' ? <path d="M6 3h12v18l-6-4-6 4z" /> : <path d="M5 13l4 4L19 7" fill="none" />}
                  </svg>
                  {STATUS_TEXT[st]}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {preview ? (
                <>
                  <button type="button" className="btn-primary" aria-haspopup="dialog" onClick={() => openReader({ title: b.title, src: preview, open: drive! })}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" /></svg>
                    اقرأ هنا
                  </button>
                  <a href={drive} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
                    تحميل
                  </a>
                </>
              ) : (
                <a href={drive ?? sourceHref(noor!)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  {drive ? 'قراءة وتحميل' : featured ? 'تحميل / قراءة' : 'قراءة وتحميل على مكتبة نور'}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
                </a>
              )}
              {drive && noor?.includes('noor-book.com') && (
                <a href={sourceHref(noor)} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">على مكتبة نور</a>
              )}
              {extras.map((x) => {
                const p = drivePreview(x.url);
                return p
                  ? <button key={x.url} type="button" aria-haspopup="dialog" className="btn-ghost text-sm" onClick={() => openReader({ title: `${b.title}: ${x.label}`, src: p, open: x.url })}>{x.label}</button>
                  : <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">{x.label}</a>;
              })}
              <button type="button" onClick={share} className="btn-ghost text-sm" aria-live="polite">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  {copied ? <path d="M5 13l4 4L19 7" /> : <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></>}
                </svg>
                {copied ? 'تم نسخ الرابط' : 'مشاركة الكتاب'}
              </button>
              {(featured ? featured.sourceIds : listed!.sourceId ? [listed!.sourceId] : []).map((id) => {
                const s = sourceById(id)!;
                return (
                  <a key={id} href={sourceHref(s.url)} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
                    المصدر: {s.name}
                  </a>
                );
              })}
            </div>
            </motion.div>
            </AnimatePresence>
            {canNav && (
              <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                <button type="button" onClick={() => go(-1)} disabled={idx === 0} className="btn-ghost px-4 py-2 text-sm disabled:opacity-30">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                  السابق
                </button>
                <span className="text-xs muted" aria-live="polite">{idx + 1} / {total}</span>
                <button type="button" onClick={() => go(1)} disabled={idx === total - 1} className="btn-ghost px-4 py-2 text-sm disabled:opacity-30">
                  التالي
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
      {reading && (
        <motion.div key="reader" ref={readerRef} role="dialog" aria-modal="true" aria-label={`قراءة: ${reading.title}`} data-lenis-prevent
          className="fixed inset-0 z-[90] flex flex-col" style={{ background: 'var(--bg)' }}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.25 }}>
          <div className="flex items-center gap-3 border-b px-3 py-2 sm:px-5" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
            <button ref={readerClose} type="button" onClick={closeReader} aria-label="إغلاق القراءة" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border text-lg" style={{ borderColor: 'var(--line)' }}>✕</button>
            <p className="min-w-0 flex-1 truncate font-display text-base font-bold sm:text-lg" style={{ color: 'var(--accent)' }}>{reading.title}</p>
            <a href={reading.open} target="_blank" rel="noopener noreferrer" className="btn-ghost shrink-0 px-3 py-1.5 text-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
              <span className="hidden sm:inline">تحميل</span>
            </a>
          </div>
          <div className="relative flex-1">
            {!frameReady && (
              <p className="absolute inset-0 grid place-items-center text-sm muted" aria-live="polite">جارٍ فتح الكتاب…</p>
            )}
            <iframe src={reading.src} title={reading.title} allow="fullscreen" className="absolute inset-0 h-full w-full border-0"
              style={{ opacity: frameReady ? 1 : 0, transition: 'opacity .3s' }} onLoad={() => setFrameReady(true)} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
