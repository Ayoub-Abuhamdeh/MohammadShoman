import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { lockScroll, unlockScroll } from '../lib/scroll';
import BookCover from './BookCover';

export interface OpenFrom { rect: DOMRect; title: string; color: string; cover?: string }
type Box = { left: number; top: number; width: number; height: number };

/**
 * The "open book" moment for books in the full list, matching the 3D shelf:
 * 1. lift: the book rises out of the grid to the middle of the screen
 * 2. open: its cover swings open on the spine (right edge, as Arabic books open) to show the title page
 * 3. the details popup fades in (onOpened), with its own cover spot left empty
 * 4. fly: the book closes and lands exactly on that cover spot, then hands over (onDone)
 */
export default function BookOpener({ from, onOpened, onDone }: { from: OpenFrom; onOpened: () => void; onDone: () => void }) {
  const [vw, vh] = [window.innerWidth, window.innerHeight];
  const W = Math.min(vw * 0.5, 240), H = (W * 4) / 3;
  const center: Box = { left: (vw - W) / 2, top: (vh - H) / 2, width: W, height: H };
  const [phase, setPhase] = useState<'lift' | 'open' | 'fly'>('lift');
  const [target, setTarget] = useState<Box>(center);
  const done = useRef(false);

  useEffect(() => { lockScroll(); return unlockScroll; }, []);

  const startFly = () => {
    onOpened();
    // wait for the popup to mount, then aim at its empty cover spot
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('[data-modal-cover]');
      if (el) { const r = el.getBoundingClientRect(); setTarget({ left: r.left, top: r.top, width: r.width, height: r.height }); }
      setPhase('fly');
    }));
  };
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };

  return createPortal(
    <div className="fixed inset-0 z-[81]" aria-hidden="true" style={{ pointerEvents: phase === 'fly' ? 'none' : 'auto' }}>
      {/* the layer catches taps while the book lifts and opens, so nothing underneath can be opened twice; it lets them through once the popup is up */}
      {/* own backdrop only while lifting/opening; the popup brings its own */}
      <motion.div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        initial={{ opacity: 0 }} animate={{ opacity: phase === 'fly' ? 0 : 1 }} transition={{ duration: phase === 'fly' ? 0.25 : 0.3 }} />
      <motion.div className="absolute" style={{ perspective: 1400 }}
        initial={{ left: from.rect.left, top: from.rect.top, width: from.rect.width, height: (from.rect.width * 4) / 3 }}
        animate={phase === 'fly' ? target : center}
        transition={phase === 'fly' ? { duration: 0.55, ease: [0.65, 0, 0.25, 1] } : { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        onAnimationComplete={() => { if (phase === 'lift') setPhase('open'); else if (phase === 'fly') finish(); }}>
        {/* title page, under the cover */}
        <div className="absolute inset-0 overflow-hidden rounded-e-md rounded-s-sm shadow-2xl" style={{ background: '#F4ECD8' }}>
          <div className="absolute inset-y-0 end-0 w-3" style={{ background: 'linear-gradient(to left, rgba(0,0,0,.18), transparent)' }} />
          <div className="flex h-full flex-col items-center justify-center gap-3 px-5 text-center" style={{ color: '#2F3B33' }}>
            <svg viewBox="-12 -12 24 24" className="h-7 w-7" fill="none" stroke="#C9A24A" strokeWidth="1"><path d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" /></svg>
            <p className="font-callig text-lg leading-snug">{from.title}</p>
            <div className="h-px w-1/2" style={{ background: '#C9A24A' }} />
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-1 rounded-full opacity-25" style={{ width: `${70 - i * 9}%`, background: '#2F3B33' }} />)}
          </div>
        </div>
        {/* cover, hinged on the spine: opens, then closes again on the way into the popup */}
        <motion.div className="absolute inset-0" style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: phase === 'open' ? 155 : 0 }}
          transition={phase === 'open' ? { duration: 0.75, ease: [0.45, 0, 0.2, 1] } : { duration: 0.5, ease: [0.45, 0, 0.2, 1] }}
          onAnimationComplete={() => { if (phase === 'open') setTimeout(startFly, 450); }}>
          <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
            <BookCover title={from.title} color={from.color} image={from.cover} size="sm" className="h-full w-full" />
          </div>
          {/* inside of the cover */}
          <div className="absolute inset-0 rounded-s-md rounded-e-sm" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', background: `linear-gradient(90deg, ${from.color}, color-mix(in srgb, ${from.color} 60%, #0b120e))` }} />
        </motion.div>
      </motion.div>
    </div>,
    document.body,
  );
}
