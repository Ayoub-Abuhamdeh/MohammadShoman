import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../lib/hooks';
import SectionIcon, { type SectionId } from './SectionIcon';
import { innerRadius, starCrossPath, starPoints, starPolygon } from '../lib/geometry';

/* ---------- geometry helpers ---------- */
export { starPoints } from '../lib/geometry';
/** Khatam / rub el hizb: two overlapping squares. */
export function Khatam({ r, ...rest }: { r: number } & React.SVGProps<SVGGElement>) {
  return (
    <g {...rest}>
      <rect x={-r} y={-r} width={r * 2} height={r * 2} pathLength={1} />
      <rect x={-r} y={-r} width={r * 2} height={r * 2} transform="rotate(45)" pathLength={1} />
    </g>
  );
}

const draw = (delay: number): CSSProperties => ({ animationDelay: `${delay}s` });

/* ---------- Rosette: nested star polygons with computed radii; turns as one piece ---------- */
// Each layer's outer radius equals the inner radius of the layer around it, so tips land exactly on the
// previous layer's corners. Layers never rotate against each other.
const R16 = 92;
const R8a = innerRadius(16, 5, R16);   // {16/5} inner  -> khatam tips
const R8b = innerRadius(8, 2, R8a);    // khatam inner  -> {8/3} tips (rotated 22.5° onto the khatam corners)
const R8c = innerRadius(8, 3, R8b);    // {8/3} inner   -> centre circle
const R8d = R8c * 0.8;
const ROT = -90 + 11.25;              // khatam tips on the {16/5} inner corners

export function Rosette({ className = '', style, start = true, spin = true }: { className?: string; style?: CSSProperties; start?: boolean; spin?: boolean }) {
  const dots = useMemo(() => Array.from({ length: 16 }, (_, i) => -90 + i * 22.5), []);
  return (
    <svg viewBox="-100 -100 200 200" className={`${className} ${start ? 'is-drawn' : ''}`} style={style} aria-hidden="true"
      fill="none" stroke="var(--gold)" strokeWidth="0.5" strokeLinejoin="miter">
      <g className={spin ? 'spin-slow' : ''}>
        <circle r="98" pathLength={1} className="draw" style={draw(0)} />
        <circle r={R16} pathLength={1} className="draw" style={draw(0.1)} />
        <polygon points={starPolygon(16, 5, R16)} pathLength={1} className="draw" style={draw(0.2)} />
        {dots.map((a) => <circle key={a} r="1.3" cx={Math.cos((a * Math.PI) / 180) * 95} cy={Math.sin((a * Math.PI) / 180) * 95} className="fade-in" style={draw(1 + (a + 90) / 720)} fill="var(--gold)" stroke="none" />)}
        <circle r={R8a} pathLength={1} className="draw" style={draw(0.4)} />
        <polygon points={starPolygon(8, 2, R8a, ROT)} pathLength={1} className="draw" style={draw(0.5)} />
        <polygon points={starPolygon(8, 3, R8b, ROT + 22.5)} pathLength={1} className="draw" style={draw(0.7)} />
        <circle r={R8c} pathLength={1} className="draw" style={draw(0.9)} />
        <polygon points={starPolygon(8, 2, R8d, ROT)} pathLength={1} className="draw" style={draw(1)} />
        <circle r={R8d * 0.3} pathLength={1} className="draw" style={draw(1.2)} />
      </g>
    </svg>
  );
}

/* ---------- Mihrab arch outline ---------- */
export function Arch({ className = '', start = true }: { className?: string; start?: boolean }) {
  return (
    <svg viewBox="0 0 400 520" preserveAspectRatio="none" className={`${className} ${start ? 'is-drawn' : ''}`} aria-hidden="true"
      fill="none" stroke="var(--gold)" strokeLinecap="round">
      <path d="M14 520 L14 210 C14 120 90 60 200 8 C310 60 386 120 386 210 L386 520" strokeWidth="1.4" pathLength={1} className="draw" style={draw(0.2)} />
      <path d="M32 520 L32 216 C32 134 100 80 200 30 C300 80 368 134 368 216 L368 520" strokeWidth="0.6" pathLength={1} className="draw" style={draw(0.5)} />
      <g transform="translate(200 8)"><polygon points={starPoints(8, 9, 4.5)} fill="var(--gold)" stroke="none" className="fade-in" style={draw(1.6)} /></g>
    </svg>
  );
}

/* ---------- Hanging lanterns (fanous) ---------- */
function Lantern({ chain, size, delay }: { chain: number; size: number; delay: number }) {
  const h = chain + size * 2.1;
  return (
    <svg width={size} height={h} viewBox={`0 0 40 ${(h / size) * 40}`} className="lantern" style={{ animationDelay: `${delay}s` }} aria-hidden="true">
      <defs>
        <radialGradient id={`glow-${chain}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFE6A3" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#C9A24A" stopOpacity="0.35" />
          <stop offset="1" stopColor="#C9A24A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${(chain / size) * 40})`} stroke="var(--gold)" strokeWidth="1" fill="none">
        <circle cx="20" cy="46" r="26" fill={`url(#glow-${chain})`} stroke="none" className="flame" />
        <path d="M20 0 L20 6 M16 6 L24 6 L27 12 L13 12 Z" />
        <path d="M13 12 Q20 4 27 12" />
        <path d="M10 18 L13 12 L27 12 L30 18 Z" fill="color-mix(in srgb, var(--gold) 30%, transparent)" />
        <path d="M10 18 L8 58 L32 58 L30 18 Z" />
        <path d="M20 18 L20 58 M14 18 L13 58 M26 18 L27 58" strokeWidth="0.6" />
        <path d="M9 30 L31 30 M8.6 44 L31.4 44" strokeWidth="0.6" />
        <g transform="translate(20 37)" strokeWidth="0.6"><polygon points={starPoints(8, 5, 2.6)} /></g>
        <path d="M8 58 L12 66 L28 66 L32 58 M14 66 L20 76 L26 66" />
        <circle cx="20" cy="38" r="2.5" fill="#FFE6A3" stroke="none" className="flame" />
      </g>
      <line x1="20" y1="0" x2="20" y2={(chain / size) * 40} stroke="var(--gold)" strokeWidth="0.8" strokeDasharray="2 2" />
    </svg>
  );
}

export function Lanterns({ phone = false }: { phone?: boolean }) {
  return (
    <>
    {phone && (
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-[5%] sm:hidden" aria-hidden="true">
        <Lantern chain={74} size={24} delay={0} />
        <Lantern chain={96} size={20} delay={0.8} />
      </div>
    )}
    <div className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden justify-between px-[6%] sm:flex" aria-hidden="true">
      <div className="flex gap-6">
        <Lantern chain={80} size={36} delay={0} />
        <Lantern chain={150} size={28} delay={0.8} />
      </div>
      <div className="flex gap-6">
        <Lantern chain={130} size={30} delay={0.4} />
        <Lantern chain={60} size={40} delay={1.2} />
      </div>
    </div>
    </>
  );
}

const LATTICE = starCrossPath(9, 9, 100, -50, -50, { inner: true, diamonds: true });

/* ---------- faint girih lattice ---------- */
export function Lattice() {
  const id = useId().replace(/:/g, '');
  // faint girih lattice behind everything
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 800">
      <defs>
        <radialGradient id={`${id}f`} cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="white" stopOpacity="0.05" />
          <stop offset="1" stopColor="white" stopOpacity="1" />
        </radialGradient>
        <mask id={`${id}m`}><rect width="800" height="800" fill={`url(#${id}f)`} /></mask>
      </defs>
      <path d={LATTICE} fill="none" stroke="var(--gold)" strokeWidth="0.7" strokeLinejoin="miter" mask={`url(#${id}m)`} opacity="0.3" />
    </svg>
  );
}

/* ---------- drifting gold stars ---------- */
export function StarDust({ count = 22 }: { count?: number }) {
  const stars = useMemo(() => {
    let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: count }, () => ({
      left: rnd() * 100, size: 6 + rnd() * 12, dur: 14 + rnd() * 16, delay: -rnd() * 30, op: 0.25 + rnd() * 0.5,
    }));
  }, [count]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {stars.map((st, i) => (
        <svg key={i} viewBox="-10 -10 20 20" className="star-dust absolute bottom-[-20px]"
          style={{ left: `${st.left}%`, width: st.size, height: st.size, animationDuration: `${st.dur}s`, animationDelay: `${st.delay}s`, opacity: st.op }}>
          <polygon points={starPoints(8, 10, 4.5)} fill="var(--gold)" />
        </svg>
      ))}
    </div>
  );
}

/* ---------- small ornament above each section title (centred on phones) ---------- */
export function TitleOrnament({ start }: { start: boolean }) {
  return (
    <svg viewBox="-120 -14 240 28" className={`mx-auto block h-7 w-56 md:mx-0 ${start ? 'is-drawn' : ''}`} aria-hidden="true" fill="none" stroke="var(--gold)" strokeWidth="1">
      <path d="M-14 0 L-110 0" pathLength={1} className="draw" style={draw(0.3)} />
      <path d="M14 0 L110 0" pathLength={1} className="draw" style={draw(0.3)} />
      <g className="spin-in" style={draw(0)}><Khatam r={8} className="draw-g" style={draw(0)} /></g>
      <circle r="3" fill="var(--gold)" stroke="none" className="fade-in" style={draw(0.6)} />
      {[-40, -70, 40, 70].map((x) => <rect key={x} x={x - 3} y={-3} width="6" height="6" transform={`rotate(45 ${x} 0)`} fill="var(--gold)" stroke="none" className="fade-in" style={draw(0.8)} />)}
    </svg>
  );
}

export function SectionTitle({ id, title, icon, sub, extra }: { id: string; title: string; icon: SectionId; sub?: ReactNode; extra?: ReactNode }) {
  const [ref, inView] = useInView<HTMLDivElement>('-40px');
  return (
    <div ref={ref} className="mb-10">
      <TitleOrnament start={inView} />
      <div className="mt-2 flex items-center gap-3">
        <SectionIcon id={icon} className="h-9 w-9 md:h-12 md:w-12" />
        <motion.h2 id={id} className="section-title !mb-0"
          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
          transition={{ duration: 0.7, ease: 'easeOut' }}>
          {title}
        </motion.h2>
        {extra}
      </div>
      {sub && (
        <motion.p className="section-sub !mb-0 mt-3" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.3, duration: 0.6 }}>
          {sub}
        </motion.p>
      )}
    </div>
  );
}

/* ---------- arabesque band (one exact row of the star-and-cross tiling) ---------- */
const BAND_PATH = starCrossPath(90, 1, 40, -40, 0, { inner: true, diamonds: true });
export function ArabesqueBand({ className = '' }: { className?: string }) {
  return (
    <svg className={`h-10 w-full ${className}`} aria-hidden="true">
      <path d={BAND_PATH} className="band-scroll" fill="none" stroke="var(--gold)" strokeWidth="0.8" strokeLinejoin="miter" opacity="0.7" />
      <line x1="0" y1="0.5" x2="100%" y2="0.5" stroke="var(--gold)" strokeWidth="0.6" opacity="0.5" />
      <line x1="0" y1="39.5" x2="100%" y2="39.5" stroke="var(--gold)" strokeWidth="0.6" opacity="0.5" />
    </svg>
  );
}
