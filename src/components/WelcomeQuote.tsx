import Icon from './Icon';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { Quote } from '../data/quotes';
import { welcomeQuote } from '../lib/quoteHistory';
import Basmala from './Basmala';
import QuoteActions from './QuoteActions';
import { INTRO_DONE } from './IntroLoader';
import { lockScroll, unlockScroll } from '../lib/scroll';

const KEY = 'welcomeShown';
/** Short passages only: the box should be read in a few seconds. */
const short = (q: Quote) => q.text.length <= 140;

/**
 * On entering the site: one short فائدة in a small box, read it, close it, go in.
 * Once per visit (tab session), after the opening screen; not for shared book links (#book=…).
 */
export default function WelcomeQuote() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState<Quote | null>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try { if (sessionStorage.getItem(KEY) || location.hash.startsWith('#book=')) return; } catch { return; }
    let t = 0;
    const show = () => { t = window.setTimeout(() => { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ } setQ(welcomeQuote(short)); setOpen(true); }, 450); };
    if ((window as Window & { __introDone?: boolean }).__introDone) show();
    else window.addEventListener(INTRO_DONE, show, { once: true });
    return () => { window.removeEventListener(INTRO_DONE, show); clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    btn.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', key);
    return () => { unlockScroll(); window.removeEventListener('keydown', key); };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && q && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" aria-hidden="true" />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="welcome-title" onClick={(e) => e.stopPropagation()}
            className="card relative w-full max-w-md overflow-hidden px-6 pb-6 pt-7 text-center shadow-2xl"
            style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--gold) 12%, var(--card)), var(--card))' }}
            initial={{ y: 24, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            <span aria-hidden="true" className="pointer-events-none absolute -top-5 start-3 font-display text-[96px] leading-none gold opacity-20">”</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="إغلاق" className="absolute end-3 top-3 grid h-8 w-8 place-items-center rounded-full muted hover:text-[var(--gold)]"><Icon name="close" /></button>
            <Basmala className="mb-3 w-full max-w-[230px]" />
            <p id="welcome-title" className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 font-display text-sm gold" style={{ borderColor: 'color-mix(in srgb, var(--gold) 45%, transparent)' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z" /></svg>
              فائدة
            </p>
            <blockquote className="text-lg font-semibold leading-[2] md:text-xl" style={{ color: 'var(--accent)' }}>«{q.text}»</blockquote>
            <p className="mt-3 text-sm muted">من كتاب <span className="font-bold gold">«{q.book.title}»</span>، ص {q.page}</p>
            <div className="mt-5"><QuoteActions q={q} /></div>
            <button ref={btn} type="button" onClick={() => setOpen(false)} className="btn-primary mt-4">ادخل الموقع</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
