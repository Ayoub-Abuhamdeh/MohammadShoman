import type { Decor as DecorKind } from '../data/timeline';

/** Small line decorations per milestone (decorative). */
export default function Decor({ kind }: { kind: DecorKind }) {
  return (
    <svg viewBox="0 0 120 56" className="h-12 w-28" aria-hidden="true" fill="none" stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'cradle' && <path d="M30 22 Q60 54 90 22 Z M30 22 L26 14 M90 22 L94 14 M42 40 L36 52 M78 40 L84 52 M30 52 L90 52 M50 22 Q60 10 70 22" />}
      {kind === 'math' && (
        <g>
          <path d="M10 6 L10 50 M30 6 L30 50 M50 6 L50 50 M70 6 L70 50 M90 6 L90 50 M110 6 L110 50 M4 14 L116 14 M4 30 L116 30 M4 46 L116 46" opacity="0.3" />
          <text x="60" y="26" textAnchor="middle" fill="var(--gold)" stroke="none" fontSize="12" direction="ltr" fontFamily="serif">x² + y² = r²</text>
          <text x="60" y="44" textAnchor="middle" fill="var(--gold)" stroke="none" fontSize="12" direction="ltr" fontFamily="serif">∫ f(x) dx · π</text>
        </g>
      )}
      {kind === 'teacher' && <path d="M30 18 a6 6 0 1 0 0.1 0 M20 52 Q22 30 30 28 Q38 30 40 52 M86 26 a5 5 0 1 0 0.1 0 M78 52 Q80 36 86 34 Q92 36 94 52 M46 40 L72 40" />}
      {kind === 'book' && <path d="M24 16 Q42 8 60 18 Q78 8 96 16 L96 48 Q78 40 60 50 Q42 40 24 48 Z M60 18 L60 50 M32 24 L52 24 M32 32 L52 32 M68 24 L88 24 M68 32 L88 32" />}
      {kind === 'stack' && <path d="M30 44 L90 44 L90 52 L30 52 Z M34 36 L84 36 L84 44 L34 44 Z M28 28 L80 28 L80 36 L28 36 Z M38 20 L86 20 L86 28 L38 28 Z" />}
      {kind === 'students' && <path d="M60 10 a6 6 0 1 0 0.1 0 M50 40 Q52 22 60 20 Q68 22 70 40 M30 32 a4 4 0 1 0 0.1 0 M24 52 Q26 40 30 38 Q34 40 36 52 M90 32 a4 4 0 1 0 0.1 0 M84 52 Q86 40 90 38 Q94 40 96 52 M46 40 a3.5 3.5 0 1 0 0.1 0 M42 52 Q43 46 46 45 Q49 46 50 52 M74 40 a3.5 3.5 0 1 0 0.1 0 M70 52 Q71 46 74 45 Q77 46 78 52" />}
      {kind === 'screen' && <path d="M34 14 L86 14 L86 44 L34 44 Z M26 44 L94 44 L98 50 L22 50 Z M42 22 L66 22 M42 28 L78 28 M42 34 L70 34 M10 10 L18 8 L20 18 L12 20 Z M100 6 L108 8 L106 18 L98 16 Z" />}
      {kind === 'writing' && <path d="M30 8 L66 8 L66 52 L30 52 Z M36 18 L60 18 M36 26 L60 26 M36 34 L60 34 M36 42 L50 42 M92 10 L74 34 L72 42 L79 38 L98 15 Z" />}
    </svg>
  );
}
