/**
 * The basmala as one calligraphic piece: Aref Ruqaa (the site's display font) draws the whole phrase in a single glyph.
 * In an SVG, so it keeps its size and place while the font is still loading.
 */
export default function Basmala({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 700 150" role="img" aria-label="بسم الله الرحمن الرحيم" className={`mx-auto block h-auto ${className}`}>
      <text x="350" y="96" textAnchor="middle" fill="var(--gold-text)" style={{ fontFamily: '"Aref Ruqaa", serif', fontSize: 100 }}>﷽</text>
    </svg>
  );
}
