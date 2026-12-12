import type { CSSProperties, ReactNode } from 'react';
import type { Stage } from '../data/timeline';
import { STAGE_LABELS, STAGE_ORDER } from '../data/timeline';

/**
 * Line-art figure (single-weight strokes, no facial features) that ages through 8 stages.
 * All stages are drawn and cross-faded; legs/arms get a walk cycle via the `walking` class
 * on a parent, and a soft breathing loop via `idle`.
 * The figure faces left = direction of travel in the RTL timeline.
 */
const o = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });
const sil = { fill: 'currentColor', stroke: 'none', opacity: 0.22 } as const;

const STAGES: Record<Stage, ReactNode> = {
  baby: (
    <g className="bob">
      <circle cx="40" cy="126" r="7" />
      <path d="M47 129 Q60 123 74 130" />
      <path className="leg-a" style={o(50, 131)} d="M50 131 L47 148" />
      <path className="leg-b" style={o(55, 131)} d="M55 131 L57 148" />
      <path className="leg-b" style={o(72, 130)} d="M72 130 L80 140 L92 147" />
      <path className="leg-a" style={o(74, 131)} d="M74 131 L82 148" />
    </g>
  ),
  student: (
    <g className="breathe">
      <g className="bob">
        <circle cx="60" cy="70" r="8" />
        <path d="M60 78 L60 114" />
        <path d="M60 87 L49 98 L44 94" />
        <rect x="34" y="86" width="15" height="5" rx="1" />
        <rect x="35" y="91" width="14" height="5" rx="1" />
        <path className="arm-swing" style={o(60, 87)} d="M60 87 L66 108" />
      </g>
      <path className="leg-a" style={o(60, 114)} d="M60 114 L54 150" />
      <path className="leg-b" style={o(60, 114)} d="M60 114 L66 150" />
    </g>
  ),
  seeker: (
    <g>
      <g style={sil}>
        <circle cx="22" cy="98" r="9" />
        <path d="M8 150 Q10 112 22 108 Q34 112 36 150 Z" />
      </g>
      <g className="breathe">
        <circle cx="76" cy="106" r="8" />
        <path d="M76 114 Q78 128 78 138" />
        <path d="M60 146 Q78 135 96 146" />
        <path d="M62 149 L94 149" />
        <path d="M77 121 L66 134" />
        <path d="M77 121 L72 138" />
        <path d="M60 136 Q65 133 69 136 Q73 133 78 136" />
      </g>
    </g>
  ),
  young: (
    <g className="breathe">
      <g className="bob">
        <circle cx="60" cy="54" r="8" />
        <path d="M60 62 L60 106" />
        <path d="M60 73 L50 86 L45 83" />
        <path d="M60 73 L54 90 L47 88" />
        <path d="M34 82 Q40 78 45 82 Q50 78 56 82 L56 91 Q50 87 45 91 Q40 87 34 91 Z" />
      </g>
      <path className="leg-a" style={o(60, 106)} d="M60 106 L53 150" />
      <path className="leg-b" style={o(60, 106)} d="M60 106 L67 150" />
    </g>
  ),
  man: (
    <g>
      <path d="M12 108 L52 108 M16 108 L16 150 M48 108 L48 150" />
      <path d="M22 104 L36 104 L38 100 L24 100 Z" />
      <path d="M70 118 L90 118 M74 118 L72 150 M86 118 L88 150 M90 118 L92 88" />
      <g className="breathe">
        <circle cx="76" cy="64" r="8" />
        <path d="M76 72 Q78 95 80 116" />
        <path d="M80 116 L58 118 L58 150" />
        <path d="M77 83 L62 96 L42 101" />
        <path d="M42 101 L38 104" />
      </g>
    </g>
  ),
  mature: (
    <g>
      <g style={sil}>
        <circle cx="20" cy="124" r="6" />
        <path d="M10 150 Q12 133 20 130 Q28 133 30 150 Z" />
        <circle cx="100" cy="126" r="5.5" />
        <path d="M91 150 Q93 135 100 132 Q107 135 109 150 Z" />
        <circle cx="36" cy="132" r="4.5" />
        <path d="M29 150 Q30 139 36 137 Q42 139 43 150 Z" />
      </g>
      <g className="breathe">
        <g className="bob">
          <circle cx="62" cy="50" r="8.5" />
          <path d="M62 59 L62 104" />
          <path d="M62 70 L48 82 L42 76" />
          <path className="arm-swing" style={o(62, 70)} d="M62 70 L72 90" />
          <path d="M55 64 L50 104 M69 64 L74 104" opacity="0.5" />
        </g>
        <path className="leg-a" style={o(62, 104)} d="M62 104 L56 150" />
        <path className="leg-b" style={o(62, 104)} d="M62 104 L68 150" />
      </g>
    </g>
  ),
  elder: (
    <g>
      <rect x="4" y="58" width="36" height="25" rx="2" />
      <path d="M22 83 L22 92 M14 92 L30 92 M10 66 L30 66 M10 72 L26 72" />
      <g className="float-pages">
        <rect x="30" y="30" width="9" height="12" rx="1" transform="rotate(-12 34 36)" />
        <rect x="46" y="20" width="9" height="12" rx="1" transform="rotate(10 50 26)" />
        <rect x="14" y="36" width="8" height="10" rx="1" transform="rotate(18 18 41)" />
      </g>
      <g className="breathe">
        <g className="bob">
          <circle cx="68" cy="54" r="8.5" />
          <path d="M68 63 Q69 84 68 106" />
          <path d="M68 74 L54 82 L44 75" />
          <path className="arm-swing" style={o(68, 74)} d="M68 74 L72 98" />
        </g>
        <path className="leg-a" style={o(68, 106)} d="M68 106 L62 150" />
        <path className="leg-b" style={o(68, 106)} d="M68 106 L74 150" />
      </g>
    </g>
  ),
  // final stage: upright and in good health, walking while writing in an open book
  old: (
    <g className="breathe">
      <g className="bob">
        <circle cx="64" cy="52" r="8.5" />
        <path d="M64 61 L64 106" />
        <path d="M57 66 L52 106 M71 66 L76 106" opacity="0.5" />
        <path d="M64 72 L52 84 L46 81" />
        <path d="M32 80 Q38 76 44 80 Q50 76 56 80 L56 90 Q50 86 44 90 Q38 86 32 90 Z" />
        <path d="M44 80 L44 90" strokeWidth="1.2" />
        <path d="M64 72 L60 92 L50 88" />
        <path d="M50 88 L45 82" strokeWidth="1.6" />
      </g>
      <path className="leg-a" style={o(64, 106)} d="M64 106 L57 150" />
      <path className="leg-b" style={o(64, 106)} d="M64 106 L71 150" />
    </g>
  ),
};

export function StageIcon({ stage, className = '' }: { stage: Stage; className?: string }) {
  const kind = stage === 'baby' ? 'cradle' : stage === 'student' || stage === 'seeker' ? 'pen' : stage === 'old' ? 'write' : 'book';
  const label = { cradle: 'مهد', pen: 'قلم', book: 'كتاب', write: 'كتابة' }[kind];
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={`${label}: ${STAGE_LABELS[stage]}`}
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'cradle' && <path d="M8 22 Q24 40 40 22 Z M8 22 L6 18 M40 22 L42 18 M14 34 L10 42 M34 34 L38 42 M8 42 L40 42" />}
      {kind === 'pen' && <path d="M34 6 L42 14 L18 38 L8 40 L10 30 Z M30 10 L38 18 M10 30 L18 38" />}
      {kind === 'book' && <path d="M6 12 Q15 8 24 13 Q33 8 42 12 L42 38 Q33 34 24 39 Q15 34 6 38 Z M24 13 L24 39" />}
      {kind === 'write' && <path d="M8 8 L30 8 L30 42 L8 42 Z M13 16 L25 16 M13 22 L25 22 M13 28 L20 28 M42 14 L26 34 L24 40 L30 37 L46 18 Z" />}
    </svg>
  );
}

interface Props {
  stage: Stage;
  progress: number; // 0..1 overall life progress (used for gradual posture/scale)
  hidden?: boolean;
  className?: string;
}

export default function LifeCharacter({ stage, progress, hidden, className = '' }: Props) {
  if (hidden) {
    return (
      <div className={`grid place-items-center ${className}`} aria-live="polite">
        <StageIcon stage={stage} className="h-14 w-14 gold" />
      </div>
    );
  }
  // gradual growth: small → tall, then stays upright
  const scale = 0.88 + Math.min(progress, 0.6) * 0.2;
  return (
    <svg viewBox="0 0 120 160" className={className} role="img" aria-label={`شخصية خطية: ${STAGE_LABELS[stage]}`}
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <g style={{ transform: `scale(${scale})`, transformOrigin: '60px 150px', transition: 'transform .4s ease' }}>
        {STAGE_ORDER.map((s) => (
          <g key={s} className="char-stage" style={{ opacity: s === stage ? 1 : 0 }} aria-hidden={s !== stage}>
            {STAGES[s]}
          </g>
        ))}
      </g>
    </svg>
  );
}
