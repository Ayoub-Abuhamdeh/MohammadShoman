import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/profile';
import { prefersReducedMotion } from '../lib/motion';
import { Rosette } from './Ornaments';

const KEY = 'introShown';
/** Fired once the opening screen is gone (or was never shown); the welcome فائدة waits for it. */
export const INTRO_DONE = 'intro-done';
const announceDone = () => { (window as Window & { __introDone?: boolean }).__introDone = true; window.dispatchEvent(new Event(INTRO_DONE)); };
// Phones get a shorter, lighter intro (no glow filter, no spinning rosette) so it never feels stuck.
const isSmall = () => typeof window !== 'undefined' && (window.matchMedia('(max-width: 767px)').matches || window.matchMedia('(pointer: coarse)').matches);

export default function IntroLoader() {
  const [show, setShow] = useState(() => {
    // skipped for shared book links (#book=…): those visitors go straight to the book
    try { return !sessionStorage.getItem(KEY) && !prefersReducedMotion() && !location.hash.startsWith('#book='); } catch { return false; }
  });

  const [ready, setReady] = useState(false);
  const [small] = useState(isSmall);

  useEffect(() => {
    if (!show) { document.documentElement.style.overflow = ''; announceDone(); return; }
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    document.documentElement.style.overflow = 'hidden';
    // wait briefly for the calligraphy font so the stroke draws real letterforms (never more than 700ms).
    // The font stylesheet loads without blocking, so first wait for it, then for the font file itself.
    let alive = true;
    const go = () => alive && setReady(true);
    const cap = setTimeout(go, 700);
    const link = document.getElementById('gfonts') as HTMLLinkElement | null;
    const sheetReady = new Promise<void>((res) => {
      if (!link || link.rel === 'stylesheet' || link.sheet) return res();
      link.addEventListener('load', () => res(), { once: true });
      link.addEventListener('error', () => res(), { once: true });
    });
    sheetReady.then(() => document.fonts?.load('700 120px "Aref Ruqaa"')).then(go, go);
    return () => { alive = false; clearTimeout(cap); document.documentElement.style.overflow = ''; };
  }, [show]);

  useEffect(() => {
    if (!ready || !show) return;
    const t = setTimeout(() => setShow(false), small ? 1500 : 2200);
    return () => clearTimeout(t);
  }, [ready, show, small]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: 'radial-gradient(circle at 50% 45%, #24453A 0%, #0F1A15 75%)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: small ? 0.35 : 0.5 }}
          onClick={() => setShow(false)}
          role="dialog"
          aria-label="شاشة الافتتاح"
        >
          <Rosette className="absolute h-[min(90vw,620px)] w-[min(90vw,620px)] opacity-50 intro-rose" start={ready} spin={false} />
          <svg viewBox="0 0 900 260" className="relative w-[92vw] max-w-3xl" role="img" aria-label={profile.shortName}>
            <text x="450" y="165" textAnchor="middle" direction="rtl" className={ready ? (small ? 'intro-name intro-fast' : 'intro-name intro-glow') : 'intro-wait'}
              style={{ fontFamily: '"Aref Ruqaa", serif', fontSize: 120, fontWeight: 700 }}>
              {profile.shortName}
            </text>
          </svg>
          <button onClick={(e) => { e.stopPropagation(); setShow(false); }} className="relative mt-6 rounded-full border border-gold/60 px-5 py-1.5 text-sm text-ivory hover:bg-gold hover:text-ink">
            تخطي
          </button>
          <style>{`
            .intro-name { fill: transparent; stroke: #E2C47A; stroke-width: 1.3; stroke-dasharray: 1600; stroke-dashoffset: 1600;
              animation: introDraw 1.6s ease-in-out forwards, introFill .5s 1.3s ease forwards; }
            .intro-glow { filter: drop-shadow(0 0 10px rgba(201,162,74,.35)); }
            .intro-fast { animation: introDraw 1s ease-out forwards, introFill .4s .8s ease forwards; }
            .intro-rose .draw, .intro-rose .draw-g > * { animation-duration: 1.1s !important; }
            .intro-wait { fill: transparent; stroke: transparent; }
            @keyframes introDraw { to { stroke-dashoffset: 0; } }
            @keyframes introFill { to { fill: #C9A24A; } }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
