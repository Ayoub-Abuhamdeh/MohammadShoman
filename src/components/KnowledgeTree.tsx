import { useState } from 'react';
import { treeEdges, treeNodes } from '../data/teachers';
import { useInView } from '../lib/hooks';
import SourceTip from './SourceTip';
import { SectionTitle } from './Ornaments';

// positions in a 800x480 box (RTL: first teacher on the right)
const POS: Record<string, [number, number]> = {
  azzam: [570, 60], albani: [230, 60], self: [400, 215],
  khutaba: [680, 400], wuaz: [507, 400], mudarrisun: [293, 400], kuttab: [120, 400],
};

export default function KnowledgeTree() {
  const [ref, inView] = useInView<HTMLDivElement>('-80px');
  const [hover, setHover] = useState<string | null>(null);

  return (
    <section id="tree" aria-labelledby="tree-title" className="section">
      <SectionTitle id="tree-title" title="الشيوخ والتلاميذ" sub="شجرة العلم: الشيوخ بالاسم وصلة التعلّم فقط." extra={<SourceTip ids={['S1']} />} />

      <div ref={ref} className="relative mx-auto mb-10 aspect-[800/480] w-full max-w-4xl">
        <svg viewBox="0 0 800 480" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {treeEdges.map(([a, b], i) => {
            const [x1, y1] = POS[a]; const [x2, y2] = POS[b];
            const my = (y1 + y2) / 2;
            const active = hover === a || hover === b;
            return (
              <path key={i} d={`M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`} fill="none"
                stroke="var(--gold)" strokeWidth={active ? 3 : 1.6} pathLength={1}
                style={{ strokeDasharray: 1, strokeDashoffset: inView ? 0 : 1, transition: `stroke-dashoffset 1.2s ease ${0.3 + i * 0.25}s, stroke-width .2s` }} />
            );
          })}
        </svg>
        {treeNodes.map((n, i) => {
          const [x, y] = POS[n.id];
          const self = n.kind === 'self';
          return (
            <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(x / 800) * 100}%`, top: `${(y / 480) * 100}%` }}>
              <button
                onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)} onBlur={() => setHover(null)}
                aria-describedby={`rel-${n.id}`}
                className={`relative whitespace-nowrap rounded-full border px-3 py-1.5 text-xs shadow-sm transition-all sm:px-5 sm:py-2.5 sm:text-base ${self ? 'font-display font-bold' : ''} ${n.kind === 'group' ? 'border-dashed' : ''}`}
                style={{
                  borderColor: 'var(--gold)',
                  background: self ? 'var(--accent)' : 'var(--card)',
                  color: self ? 'var(--bg)' : 'var(--fg)',
                  opacity: inView ? 1 : 0, transform: inView ? 'scale(1)' : 'scale(.8)',
                  transition: `opacity .5s ${i * 0.15}s, transform .5s ${i * 0.15}s`,
                }}>
                {n.name}
              </button>
              <span id={`rel-${n.id}`} role="tooltip"
                className={`card pointer-events-none absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 whitespace-nowrap px-3 py-1 text-xs shadow-lg transition-opacity ${hover === n.id ? 'opacity-100' : 'opacity-0'}`}>
                {n.relation}
              </span>
            </div>
          );
        })}
        <p className="absolute inset-x-0 top-full mt-4 text-center sm:mt-2 text-xs sm:text-sm" style={{ color: 'var(--muted)', opacity: inView ? 1 : 0, transition: 'opacity .6s 1.2s' }}>
          له تلاميذ كثيرون في عمّان
        </p>
      </div>
    </section>
  );
}
