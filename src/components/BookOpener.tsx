import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { lockScroll, unlockScroll } from '../lib/scroll';
import BookCover from './BookCover';

export interface OpenFrom { rect: DOMRect; title: string; color: string; cover?: string }

/**
 * The "open book" moment for books in the full list, matching the 3D shelf:
 * the book lifts out of the grid to the middle of the screen, its cover swings open on the spine
 * (right edge, as Arabic books open) to show the first page, then the details popup takes over.
 */
export default function BookOpener({ from, onDone }: { from: OpenFrom; onDone: () => void }) {
  const [vw, vh] = [window.innerWidth, window.innerHeight];
  const W = Math.min(vw * 0.5, 240), H = (W * 4) / 3;
  const target = { left: (vw - W) / 2, top: (vh - H) / 2, width: W, height: H };
  const [phase, setPhase] = useState<'lift' | 'open'>('lift');

  useEffect(() => { lockScroll(); return unlockScroll; }, []);

  return createPortal(
    <motion.div className="fixed inset-0 z-[79] bg-black/45 backdrop-blur-[2px]" aria-hidden="true"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <motion.div className="absolute" style={{ perspective: 1400 }}
        initial={{ left: from.rect.left, top: from.rect.top, width: from.rect.width, height: from.rect.width * 4 / 3 }}
        animate={target}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        onAnimationComplete={() => setPhase('open')}>
        {/* first page, under the cover */}
        <div className="absolute inset-0 overflow-hidden rounded-e-md rounded-s-sm shadow-2xl" style={{ background: '#F4ECD8' }}>
          <div className="absolute inset-y-0 end-0 w-3" style={{ background: 'linear-gradient(to left, rgba(0,0,0,.18), transparent)' }} />
          <div className="flex h-full flex-col items-center justify-center gap-3 px-5 text-center" style={{ color: '#2F3B33' }}>
            <svg viewBox="-12 -12 24 24" className="h-7 w-7" fill="none" stroke="#C9A24A" strokeWidth="1"><path d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" /></svg>
            <p className="font-callig text-lg leading-snug">{from.title}</p>
            <div className="h-px w-1/2" style={{ background: '#C9A24A' }} />
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-1 rounded-full opacity-25" style={{ width: `${70 - i * 9}%`, background: '#2F3B33' }} />)}
          </div>
        </div>
        {/* cover, hinged on the spine */}
        <motion.div className="absolute inset-0" style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          initial={{ rotateY: 0 }} animate={phase === 'open' ? { rotateY: 155 } : { rotateY: 0 }}
          transition={{ duration: 0.75, ease: [0.45, 0, 0.2, 1] }}
          onAnimationComplete={() => { if (phase === 'open') onDone(); }}>
          <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
            <BookCover title={from.title} color={from.color} image={from.cover} size="sm" className="h-full w-full" />
          </div>
          {/* inside of the cover */}
          <div className="absolute inset-0 rounded-s-md rounded-e-sm" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', background: `linear-gradient(90deg, ${from.color}, color-mix(in srgb, ${from.color} 60%, #0b120e))` }} />
        </motion.div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
