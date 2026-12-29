import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/profile';
import { bookCount } from '../data/stats';
import { useInView, useReducedMotion } from '../lib/hooks';
import { scrollToTarget } from '../lib/scroll';
import SourceTip from './SourceTip';
import { Arch, Lanterns, Rosette, StarDust, starPoints } from './Ornaments';
import { starCrossPath } from '../lib/geometry';

const LATTICE = starCrossPath(9, 9, 100, -50, -50, { inner: true, diamonds: true });

function Counter({ value, prefix, start }: { value: number; prefix: string; start: boolean }) {
  const reduce = useReducedMotion();
  const from = value > 1000 ? value - 60 : 0;
  const [n, setN] = useState(reduce ? value : from);
  useEffect(() => {
    if (reduce) { setN(value); return; }
    if (!start) return;
    let raf = 0; const t0 = performance.now(); const dur = 1600;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, value, from, reduce]);
  // the display font draws «+» and the thousands mark like letters: long numbers use the text font
  return <span className={value >= 10000 ? 'font-body' : undefined}>{prefix}{value >= 10000 ? n.toLocaleString('en-US') : n}</span>;
}

function Lattice() {
  // faint girih lattice behind everything
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 800">
      <defs>
        <radialGradient id="heroFade" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="white" stopOpacity="0.05" />
          <stop offset="1" stopColor="white" stopOpacity="1" />
        </radialGradient>
        <mask id="heroMask"><rect width="800" height="800" fill="url(#heroFade)" /></mask>
      </defs>
      <path d={LATTICE} fill="none" stroke="var(--gold)" strokeWidth="0.7" strokeLinejoin="miter" mask="url(#heroMask)" opacity="0.3" />
    </svg>
  );
}

export default function Hero() {
  const [statsRef, statsIn] = useInView<HTMLDivElement>();
  const bg = useRef<HTMLDivElement>(null);
  const rose = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState(false);

  const [secRef, seen] = useInView<HTMLElement>();

  // the arch and the name are drawn when the visitor reaches them, at the end of the page
  useEffect(() => { if (!seen) return; const t = setTimeout(() => setDrawn(true), 150); return () => clearTimeout(t); }, [seen]);

  useEffect(() => {
    if (reduce) return;
    const on = () => {
      const y = Math.max(0, -(secRef.current?.getBoundingClientRect().top ?? 0));
      if (bg.current) bg.current.style.transform = `translateY(${y * 0.25}px)`;
      if (rose.current) rose.current.style.transform = `translate(-50%, calc(-50% + ${y * 0.4}px)) rotate(${y * 0.05}deg) scale(${1 + y * 0.0003})`;
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [reduce, secRef]);

  const info = [
    { k: 'وُلد في', v: `عمّان، ${profile.birth.gregorian}`, s: `(${profile.birth.hijri})`, ids: ['S1'] },
    { k: 'أصله من', v: profile.origin, s: '', ids: ['S1'] },
    { k: 'مؤلفاته', v: `${bookCount} كتاباً`, s: 'في المكتبة', ids: ['S1', 'S2', 'S3', 'S4'] },
  ];

  return (
    <section ref={secRef} id="about" aria-labelledby="hero-title" className="relative flex min-h-screen items-center overflow-hidden pt-20">
      <div ref={bg} className="absolute -inset-20 will-change-transform"><Lattice /></div>
      <StarDust />
      <Lanterns />

      <div className="section relative w-full text-center">
        {/* mihrab arch + rosette framing the name */}
        <div className="pointer-events-none absolute inset-x-0 top-6 mx-auto h-[min(78vh,620px)] w-[min(92vw,560px)] opacity-60" aria-hidden="true"
          style={{ maskImage: 'linear-gradient(to bottom, #000 0, #000 270px, transparent 350px)', WebkitMaskImage: 'linear-gradient(to bottom, #000 0, #000 270px, transparent 350px)' }}>
          <Arch className="h-full w-full" start={drawn} />
        </div>
        <div ref={rose} className="pointer-events-none absolute left-1/2 h-[min(60vw,360px)] w-[min(60vw,360px)] opacity-30 will-change-transform"
          style={{ top: 'calc(24px + min(78vh, 620px) * 0.4)', transform: 'translate(-50%, -50%)' }} aria-hidden="true">
          <Rosette className="h-full w-full" start={drawn} />
        </div>

        <div className="relative pt-10">
          <motion.h1 id="hero-title" initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={seen ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined} transition={{ delay: 0.2, duration: 1 }}
            className="font-callig gold-shimmer text-5xl font-bold sm:text-7xl md:text-8xl" style={{ lineHeight: 1.5 }}>
            {profile.name}
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : undefined} transition={{ delay: 0.5 }} className="mt-2 font-display text-xl md:text-2xl muted">
            {profile.tagline}
          </motion.p>
        </div>

        <div className="relative mx-auto mt-8 grid max-w-4xl gap-2 sm:mt-12 sm:grid-cols-3 sm:gap-4">
          {info.map((c, i) => (
            <motion.div key={c.k} initial={{ opacity: 0, y: 24 }} animate={seen ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.6 + i * 0.15 }}
              whileHover={{ y: -4 }}
              className="card relative overflow-hidden px-4 py-2.5 text-center backdrop-blur-sm max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:gap-x-2 max-sm:pe-24 max-sm:text-start sm:p-5" style={{ background: 'var(--card)' }}>
              <svg viewBox="-20 -20 40 40" className="absolute -start-4 -top-4 h-16 w-16 opacity-20 spin-mid" aria-hidden="true">
                <polygon points={starPoints(8, 18, 9)} fill="none" stroke="var(--gold)" />
              </svg>
              <span className="absolute end-3 top-3"><SourceTip ids={c.ids} align="end" /></span>
              <p className="text-sm muted">{c.k}</p>
              <p className="font-display text-lg font-bold sm:text-2xl">{c.v}</p>
              {c.s && <p className="text-sm muted">{c.s}</p>}
            </motion.div>
          ))}
        </div>

        <div ref={statsRef} className="relative mx-auto mt-6 grid max-w-4xl grid-cols-2 gap-x-6 gap-y-3 border-y py-4 sm:mt-10 sm:gap-6 sm:py-6 md:grid-cols-4" style={{ borderColor: 'var(--line)' }}>
          {profile.stats.map((s) => (
            <div key={s.label}>
              <p className="font-display text-3xl font-bold gold sm:text-4xl"><Counter value={s.value} prefix={s.prefix} start={statsIn} /></p>
              <p className="text-sm muted">{s.label}</p>
            </div>
          ))}
        </div>

        <motion.button onClick={() => scrollToTarget('#timeline')} className="btn-primary relative mt-6 sm:mt-10"
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
          ابدأ الرحلة
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="animate-bounce"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
        </motion.button>
      </div>
    </section>
  );
}
