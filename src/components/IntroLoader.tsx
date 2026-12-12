import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/profile';
import { prefersReducedMotion } from '../lib/motion';
import { Rosette } from './Ornaments';

const KEY = 'introShown';

export default function IntroLoader() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem(KEY) && !prefersReducedMotion(); } catch { return false; }
  });

  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!show) { document.documentElement.style.overflow = ''; return; }
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    document.documentElement.style.overflow = 'hidden';
    // wait for the calligraphy font (max 700ms) so the stroke draws real letterforms
    let alive = true;
    const go = () => alive && setReady(true);
    const cap = setTimeout(go, 700);
    document.fonts?.load('700 120px "Aref Ruqaa"').then(go, go);
    return () => { alive = false; clearTimeout(cap); document.documentElement.style.overflow = ''; };
  }, [show]);

  useEffect(() => {
    if (!ready || !show) return;
    const t = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(t);
  }, [ready, show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: 'radial-gradient(circle at 50% 45%, #24453A 0%, #0F1A15 75%)' }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6 }}
          role="dialog"
          aria-label="شاشة الافتتاح"
        >
          <Rosette className="absolute h-[min(90vw,620px)] w-[min(90vw,620px)] opacity-50" start={ready} />
          <svg viewBox="0 0 900 260" className="relative w-[92vw] max-w-3xl" role="img" aria-label={profile.shortName}>
            <text x="450" y="165" textAnchor="middle" direction="rtl" className={ready ? 'intro-name' : 'intro-wait'}
              style={{ fontFamily: '"Aref Ruqaa", serif', fontSize: 120, fontWeight: 700 }}>
              {profile.shortName}
            </text>
          </svg>
          <button onClick={() => setShow(false)} className="relative mt-6 rounded-full border border-gold/60 px-5 py-1.5 text-sm text-ivory hover:bg-gold hover:text-ink">
            تخطي
          </button>
          <style>{`
            .intro-name { fill: transparent; stroke: #E2C47A; stroke-width: 1.3; stroke-dasharray: 1600; stroke-dashoffset: 1600;
              animation: introDraw 2s ease-in-out forwards, introFill .7s 1.7s ease forwards; filter: drop-shadow(0 0 10px rgba(201,162,74,.35)); }
            .intro-wait { fill: transparent; stroke: transparent; }
            @keyframes introDraw { to { stroke-dashoffset: 0; } }
            @keyframes introFill { to { fill: #C9A24A; } }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
