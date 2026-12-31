import Icon from './Icon';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { driveId, hostedPdfs, OPEN_PAGE, type OpenPageDetail } from '../lib/pageLink';
import { lockScroll, unlockScroll } from '../lib/scroll';

const PdfPages = lazy(() => import('./PdfPages'));

/** Full-screen reader: «اقرأ هنا» opens it on page 1, a search hit on its exact page. It has its own history step, so the phone's back button closes it and the search results are still there. */
export default function PageReader() {
  const [open, setOpen] = useState<(OpenPageDetail & { id: string }) | null>(null);
  const [own, setOwn] = useState<boolean | null>(null); // the PDF is next to the site (null: still checking)
  const [at, setAt] = useState<{ n: number; total: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let turn = 0;
    const on = (e: Event) => {
      const d = (e as CustomEvent<OpenPageDetail>).detail;
      const id = driveId(d.driveUrl);
      if (!id) return;
      const mine = ++turn;
      setAt(null); setOwn(null); setOpen({ ...d, id });
      window.history.pushState({ ...window.history.state, page: true }, '', window.location.href);
      void hostedPdfs().then((s) => { if (mine === turn) setOwn(s.has(id)); });
    };
    const pop = () => { if (!window.history.state?.page) setOpen(null); };
    window.addEventListener(OPEN_PAGE, on);
    window.addEventListener('popstate', pop);
    return () => { window.removeEventListener(OPEN_PAGE, on); window.removeEventListener('popstate', pop); };
  }, []);

  const close = () => { if (window.history.state?.page) window.history.back(); else setOpen(null); };
  const closeRef = useRef(close); closeRef.current = close;
  const isOpen = !!open;
  useEffect(() => {
    if (!isOpen) return;
    const from = document.activeElement as HTMLElement | null;
    lockScroll();
    btn.current?.focus();
    // first in line, and alone: a book's popup may be open under the reader
    const key = (e: KeyboardEvent) => { e.stopImmediatePropagation(); if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', key, true);
    return () => { unlockScroll(); window.removeEventListener('keydown', key, true); from?.focus?.({ preventScroll: true }); };
  }, [isOpen]);

  if (!open) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`قراءة: ${open.title}`} data-lenis-prevent className="fixed inset-0 z-[90] flex flex-col" style={{ background: 'var(--bg)' }}>
      <div className="flex items-center gap-3 border-b px-3 py-2 sm:px-5" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
        <button ref={btn} type="button" onClick={close} aria-label="إغلاق القراءة" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border text-lg" style={{ borderColor: 'var(--line)' }}><Icon name="close" /></button>
        <p className="min-w-0 flex-1 truncate font-display text-base font-bold sm:text-lg" style={{ color: 'var(--accent)' }}>{open.title}</p>
        <span className="shrink-0 text-sm gold" aria-live="polite">{at ? `ص ${at.n} / ${at.total}` : `ص ${open.page}`}</span>
        {own !== null && (
          <a href={own ? `pdf/${open.id}.pdf` : open.driveUrl} {...(own ? { download: `${open.title.replace(/[\\/:*?"<>|]/g, ' ')}.pdf` } : { target: '_blank', rel: 'noopener noreferrer' })}
            aria-label="تحميل الكتاب" title="تحميل الكتاب" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border" style={{ borderColor: 'var(--line)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
          </a>
        )}
      </div>
      {own === false && open.page > 1 && <p className="px-4 py-2 text-center text-sm muted">هذا الكتاب يُفتح من أوله. انزل إلى صفحة {open.page}.</p>}
      <div className="relative flex-1">
        <Suspense fallback={null}>
          {own && <PdfPages url={`pdf/${open.id}.pdf`} page={open.page} onPage={(n, total) => setAt({ n, total })} onError={() => { setAt(null); setOwn(false); }} />}
        </Suspense>
        {own === false && <iframe src={`https://drive.google.com/file/d/${open.id}/preview`} title={open.title} allow="fullscreen" className="absolute inset-0 h-full w-full border-0" />}
      </div>
    </div>,
    document.body,
  );
}
