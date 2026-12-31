import { useEffect, useMemo, useRef, useState } from 'react';
import { booksByYear, gregorianOf } from '../data/bookYears';
import { timeline } from '../data/timeline';
import { toEastern } from '../lib/arabic';
import { openBookFrom } from '../lib/bookLink';
import { scrollToTarget } from '../lib/scroll';
import { starPoints } from './Ornaments';
import SectionIcon from './SectionIcon';

/** A timeline card asks the chart to show one year: window.dispatchEvent(new CustomEvent(SHOW_YEAR, { detail: hijri })). */
export const SHOW_YEAR = 'books-year';
/** Timeline stations that have a Hijri year: marked with a star above their bar. */
const stations = new Map(timeline.filter((e) => e.hijri).map((e) => [parseInt(e.hijri!), e.title]));

const countWord = (n: number) => (n === 1 ? 'كتاب واحد' : n === 2 ? 'كتابان' : n <= 10 ? `${toEastern(n)} كتب` : `${toEastern(n)} كتابًا`);

/** How many books came out in each Hijri year, from the dates printed in the books themselves. */
export default function BooksPerYear() {
  const { years, undated } = useMemo(booksByYear, []);
  const max = Math.max(...years.map((y) => y.books.length));
  const dated = years.reduce((a, y) => a + y.books.length, 0);
  const [sel, setSel] = useState(years[years.length - 1].hijri);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const h = (e as CustomEvent<number>).detail;
      if (!years.some((y) => y.hijri === h && y.books.length)) return;
      setSel(h);
      const el = box.current;
      if (el) scrollToTarget(el.getBoundingClientRect().top + window.scrollY - 80);
    };
    window.addEventListener(SHOW_YEAR, on);
    return () => window.removeEventListener(SHOW_YEAR, on);
  }, [years]);
  const cur = years.find((y) => y.hijri === sel)!;
  const [g1, g2] = gregorianOf(sel);
  const first = years[0].hijri, last = years[years.length - 1].hijri;
  /** Axis years: both ends, every 10 years (every 5 on wide screens), none crowding an end. */
  const axisLabel = (h: number): 'all' | 'wide' | null => {
    if (h === first || h === last) return 'all';
    if (h - first < 3 || last - h < 3 || h % 5) return null;
    return h % 10 === 0 ? 'all' : 'wide';
  };
  /** Bars are thin on phones: touching or dragging across the chart picks the nearest year that has books. */
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.min(years.length - 1, Math.max(0, Math.floor(((r.right - e.clientX) / r.width) * years.length))); // RTL: oldest on the right
    let best = -1;
    for (let d = 0; d < years.length && best < 0; d++) for (const j of [i - d, i + d]) if (best < 0 && years[j]?.books.length) best = j;
    if (best >= 0 && years[best].hijri !== sel) setSel(years[best].hijri);
  };

  return (
    <div id="years" className="scroll-mt-16 px-5 pb-10 md:pb-14">
      {/* the golden thread of the timeline runs down into its last station: the books */}
      <div className="mx-auto flex flex-col items-center" aria-hidden="true">
        <div className="h-6 w-px" style={{ background: 'linear-gradient(var(--line), var(--gold))' }} />
        <svg viewBox="-10 -10 20 20" className="h-5 w-5"><polygon points={starPoints(8, 9.5, 5)} fill="var(--gold)" /></svg>
        <div className="h-3 w-px bg-gold/60" />
      </div>
      <div ref={box} className="card mx-auto max-w-3xl p-4 md:p-5">
        <h3 className="flex items-center gap-2.5 font-display text-xl" style={{ color: 'var(--accent)' }}><SectionIcon id="years" />الكتب في كل سنة</h3>
        <p className="text-xs leading-6 muted">
          بحسب التاريخ المذكور في الكتاب نفسه.
          {' '}{toEastern(dated)} كتابًا لها تاريخ، و{toEastern(undated.length)} بلا تاريخ في نسختها.
        </p>

        {/* bars: oldest on the right (RTL), like the timeline above */}
        <div className="mt-3 flex h-20 touch-pan-y select-none items-end gap-[2px] md:h-24 md:gap-1" role="group" aria-label="عدد الكتب في كل سنة هجرية"
          onPointerDown={pick} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') pick(e); }}>
          {years.map((y) => {
            const n = y.books.length;
            const on = y.hijri === sel;
            return (
              <button key={y.hijri} type="button" onClick={() => setSel(y.hijri)} disabled={!n}
                aria-pressed={on} aria-label={`${y.hijri}هـ: ${n ? countWord(n) : 'لا كتب'}${stations.has(y.hijri) ? `، محطة: ${stations.get(y.hijri)}` : ''}`}
                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end disabled:cursor-default">
                {stations.has(y.hijri) && (
                  <svg viewBox="-10 -10 20 20" className="mb-1 h-3 w-3 shrink-0 md:h-3.5 md:w-3.5" aria-hidden="true"><polygon points={starPoints(8, 9.5, 5)} fill="none" stroke="var(--gold)" strokeWidth="2" /></svg>
                )}
                {n > 0 && <span className={`mb-1 text-[10px] leading-none md:block md:text-xs ${on ? 'gold font-bold' : 'muted hidden'}`}>{toEastern(n)}</span>}
                <span className="w-full rounded-t-sm transition-colors duration-200"
                  style={{ height: n ? `${Math.max(6, (n / max) * 100)}%` : 2, maxHeight: 'calc(100% - 1rem)',
                    background: on ? 'var(--gold)' : n ? 'color-mix(in srgb, var(--gold) 45%, transparent)' : 'var(--line)' }} />
              </button>
            );
          })}
        </div>
        <div className="mt-1 flex gap-[2px] border-t pt-1 md:gap-1" style={{ borderColor: 'var(--line)' }} aria-hidden="true">
          {years.map((y) => (
            <span key={y.hijri} className="relative min-w-0 flex-1 text-center text-[10px] muted">
              {axisLabel(y.hijri) && (
                <span className={`absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap ${axisLabel(y.hijri) === 'wide' ? 'hidden md:inline' : ''}`}>{toEastern(y.hijri)}</span>
              )}
            </span>
          ))}
        </div>

        <div className="mt-6 border-t pt-3" style={{ borderColor: 'var(--line)' }} aria-live="polite">
          <p className="font-display text-base" style={{ color: 'var(--accent)' }}>
            <span className="gold">{toEastern(sel)}هـ</span>
            <span className="ms-2 font-body text-xs muted">({g1}–{g2}م)</span>
            <span className="ms-3 font-body text-sm">{countWord(cur.books.length)}</span>
          </p>
          {stations.has(sel) && <p className="mt-1 text-sm gold">☆ من محطات الرحلة: {stations.get(sel)}</p>}
          <ul className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {cur.books.map(({ title }) => (
              <li key={title.title} className="shrink-0 sm:shrink">
                <button type="button" onClick={(e) => openBookFrom(title.slug, e.currentTarget)} aria-haspopup="dialog"
                  className="rounded-full border whitespace-nowrap px-3 py-1.5 text-sm transition-colors hover:border-[var(--gold)]" style={{ borderColor: 'var(--line)' }}>
                  {title.title}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] muted">☆ فوق العمود: سنة لها محطة في الرحلة أعلاه.</p>
        </div>
      </div>
    </div>
  );
}
