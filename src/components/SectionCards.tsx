import { scrollToTarget } from '../lib/scroll';
import SectionIcon, { siteSections } from './SectionIcon';

/** Phones: every section as a card, above the search. A tap goes straight to it. */
export default function SectionCards() {
  return (
    <nav aria-label="أقسام الموقع" className="relative mb-8 grid grid-cols-3 gap-2 md:hidden">
      {siteSections.map((s) => (
        <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); scrollToTarget(`#${s.id}`); }}
          className="card flex min-h-[84px] flex-col items-center justify-center gap-1.5 px-1 py-2.5 text-center transition-transform active:scale-95">
          <SectionIcon id={s.id} className="h-8 w-8" />
          <span className="font-display text-[15px] font-bold !leading-6" style={{ color: 'var(--accent)' }}>{s.label}</span>
        </a>
      ))}
    </nav>
  );
}
