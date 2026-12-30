import { scrollToTarget } from '../lib/scroll';
import SectionIcon, { siteSections } from './SectionIcon';

/** Phones: every section as a card, above the search. A tap goes straight to it. Below them, the way to the relations map. */
export default function SectionCards() {
  return (
    <div className="relative mb-8">
      <nav aria-label="أقسام الموقع" className="grid grid-cols-3 gap-2 md:hidden">
        {siteSections.map((s) => (
          <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); scrollToTarget(`#${s.id}`); }}
            className="card flex min-h-[84px] flex-col items-center justify-center gap-1.5 px-1 py-2.5 text-center transition-transform active:scale-95">
            <SectionIcon id={s.id} className="h-8 w-8" />
            <span className="font-display text-[15px] font-bold !leading-6" style={{ color: 'var(--accent)' }}>{s.label}</span>
          </a>
        ))}
      </nav>
      {/* its own page (map.html), so on every screen size */}
      <a href="map.html" className="card mt-2 flex min-h-[72px] items-center justify-center gap-3 px-4 py-2.5 transition-transform active:scale-95 md:mx-auto md:mt-0 md:w-fit md:px-8">
        <SectionIcon id="map" className="h-9 w-9" />
        <span className="font-display text-lg font-bold !leading-7" style={{ color: 'var(--accent)' }}>خريطة الصلات</span>
      </a>
    </div>
  );
}
