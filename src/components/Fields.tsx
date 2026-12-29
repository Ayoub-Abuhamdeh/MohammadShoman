import { motion } from 'framer-motion';
import { categories, countsByCategory, type CategoryId } from '../data/books';
import { useInView, useReducedMotion } from '../lib/hooks';
import { SectionTitle, starPoints } from './Ornaments';

export default function Fields({ onPick }: { onPick: (id: CategoryId) => void }) {
  const counts = countsByCategory(); // computed from books.ts
  const max = Math.max(...Object.values(counts));
  const reduce = useReducedMotion();
  // float and spin only while the section is on screen
  const [ref, onScreen] = useInView<HTMLElement>('100px', false);
  const sorted = [...categories].sort((a, b) => counts[b.id] - counts[a.id]);

  return (
    <section ref={ref} id="fields" aria-labelledby="fields-title" className="section">
      <SectionTitle id="fields-title" title="مجالات التأليف" icon="fields" />
      <div className="flex flex-wrap items-center justify-center gap-4">
        {sorted.map((c, i) => {
          const size = 130 + Math.sqrt(counts[c.id] / max) * 120;
          return (
            <motion.button key={c.id} onClick={() => onPick(c.id)}
              aria-label={`${c.label}: ${counts[c.id]} عنواناً. اعرضها في المكتبة`}
              initial={{ opacity: 0, scale: 0.4, rotate: -90 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }}
              animate={reduce || !onScreen ? { y: 0 } : { y: [0, -8, 0] }}
              transition={{ opacity: { delay: i * 0.08 }, scale: { delay: i * 0.08, type: 'spring' }, rotate: { delay: i * 0.08, duration: 0.9 }, y: { duration: 4 + (i % 3), repeat: Infinity, ease: 'easeInOut' } }}
              whileHover={{ scale: 1.08 }}
              className="group relative grid place-items-center text-center text-ivory"
              style={{ width: size, height: size }}>
              <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full drop-shadow-lg" aria-hidden="true">
                <defs>
                  <radialGradient id={`fg-${c.id}`} cx="40%" cy="35%" r="70%">
                    <stop offset="0" stopColor={c.color} stopOpacity="0.85" />
                    <stop offset="1" stopColor={c.color} />
                  </radialGradient>
                </defs>
                <g className={i % 2 ? 'spin-rev' : 'spin-slow'} style={{ animationDuration: `${50 + i * 8}s`, animationPlayState: onScreen ? 'running' : 'paused' }}>
                  <polygon points={starPoints(8, 98, 76)} fill={`url(#fg-${c.id})`} stroke="var(--gold)" strokeWidth="2.5" />
                  <polygon points={starPoints(8, 88, 68)} fill="none" stroke="var(--gold)" strokeWidth="0.8" opacity="0.6" />
                </g>
                <circle r="60" fill="none" stroke="var(--gold)" strokeWidth="0.6" strokeDasharray="2 4" className="transition-opacity group-hover:opacity-100" opacity="0.4" />
              </svg>
              <span className="relative px-4">
                <span className="block font-display text-3xl font-bold text-gold-light">{counts[c.id]}</span>
                <span className="block text-[11px] leading-5 sm:text-xs">{c.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
