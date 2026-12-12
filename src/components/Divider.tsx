import { useInView } from '../lib/hooks';
import { Khatam, starPoints } from './Ornaments';

/** Animated geometric divider: lines grow from the centre, the star turns in. */
export default function Divider() {
  const [ref, inView] = useInView<HTMLDivElement>('-20px');
  return (
    <div ref={ref} aria-hidden="true" className="mx-auto max-w-6xl px-5 py-2">
      <svg viewBox="-600 -24 1200 48" className={`h-10 w-full ${inView ? 'is-drawn' : ''}`} preserveAspectRatio="xMidYMid meet" fill="none" stroke="var(--gold)">
        <defs>
          <linearGradient id="divFade" x1="0" x2="1">
            <stop offset="0" stopColor="var(--gold)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--gold)" stopOpacity="1" />
            <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="-560" y1="0" x2="560" y2="0" stroke="url(#divFade)" strokeWidth="0.8" className="grow-x" />
        <line x1="-420" y1="-6" x2="420" y2="-6" stroke="url(#divFade)" strokeWidth="0.4" className="grow-x" style={{ animationDelay: '.2s' }} />
        <line x1="-420" y1="6" x2="420" y2="6" stroke="url(#divFade)" strokeWidth="0.4" className="grow-x" style={{ animationDelay: '.2s' }} />
        <circle r="20" fill="var(--bg)" stroke="none" />
        <g className="spin-in"><Khatam r={13} className="draw-g" strokeWidth="1.1" /></g>
        <polygon points={starPoints(8, 8, 4)} fill="var(--gold)" stroke="none" className="fade-in" style={{ animationDelay: '.7s' }} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <g transform={`translate(${d * 70} 0)`}><polygon points={starPoints(8, 7, 3.5)} strokeWidth="0.8" fill="var(--bg)" className="fade-in" style={{ animationDelay: '.6s' }} /></g>
            <g transform={`translate(${d * 130} 0)`}><rect x="-3" y="-3" width="6" height="6" transform="rotate(45)" fill="var(--gold)" stroke="none" className="fade-in" style={{ animationDelay: '.8s' }} /></g>
          </g>
        ))}
      </svg>
    </div>
  );
}
