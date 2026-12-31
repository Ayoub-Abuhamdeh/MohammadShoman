const PATHS = { close: 'M5 5l14 14M19 5L5 19', plus: 'M12 4v16M4 12h16', minus: 'M4 12h16' };

/** Drawn, not typed: a text glyph (✕ + −) sits on the font's baseline, so it is never quite centred in a circle. */
export default function Icon({ name, size = 16 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="block" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
