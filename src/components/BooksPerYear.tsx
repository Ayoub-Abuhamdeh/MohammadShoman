import { useMemo, useState } from 'react';
import { booksByYear, gregorianOf } from '../data/bookYears';
import { toEastern } from '../lib/arabic';
import { pushBook } from '../lib/bookLink';

const countWord = (n: number) => (n === 1 ? 'كتاب واحد' : n === 2 ? 'كتابان' : n <= 10 ? `${toEastern(n)} كتب` : `${toEastern(n)} كتاباً`);

/** How many books came out in each Hijri year, from the dates printed in the books themselves. */
export default function BooksPerYear() {
  const { years, undated } = useMemo(booksByYear, []);
  const max = Math.max(...years.map((y) => y.books.length));
  const dated = years.reduce((a, y) => a + y.books.length, 0);
  const [sel, setSel] = useState(years[years.length - 1].hijri);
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
  const open = (slug: string) => {
    pushBook(slug);
    window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
  };

  return (
    <div className="section pt-0">
      <div className="card mx-auto max-w-5xl p-5 md:p-8">
        <h3 className="font-display text-2xl gold md:text-3xl">الكتب في كل سنة</h3>
        <p className="mt-1 text-sm leading-7 muted">
          سنة الطبعة الأولى كما في صفحة حقوق الطبع من كل كتاب، فإن لم تُذكر فالتاريخ الذي كتبه الشيخ تحت اسمه في المقدمة.
          {' '}{toEastern(dated)} كتاباً لها تاريخ، و{toEastern(undated.length)} بلا تاريخ في نسختها.
        </p>

        {/* bars: oldest on the right (RTL), like the timeline above */}
        <div className="mt-6 flex h-40 touch-pan-y select-none items-end gap-[2px] md:h-48 md:gap-1" role="group" aria-label="عدد الكتب في كل سنة هجرية"
          onPointerDown={pick} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') pick(e); }}>
          {years.map((y) => {
            const n = y.books.length;
            const on = y.hijri === sel;
            return (
              <button key={y.hijri} type="button" onClick={() => setSel(y.hijri)} disabled={!n}
                aria-pressed={on} aria-label={`${y.hijri}هـ: ${n ? countWord(n) : 'لا كتب'}`}
                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end disabled:cursor-default">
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

        <div className="mt-8 border-t pt-5" style={{ borderColor: 'var(--line)' }} aria-live="polite">
          <p className="font-display text-xl" style={{ color: 'var(--accent)' }}>
            <span className="gold">{toEastern(sel)}هـ</span>
            <span className="ms-2 font-body text-sm muted">({g1}–{g2}م)</span>
            <span className="ms-3 font-body text-base">{countWord(cur.books.length)}</span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {cur.books.map(({ title, basis }) => (
              <li key={title.title}>
                <button type="button" onClick={() => open(title.slug)} aria-haspopup="dialog"
                  className="rounded-full border px-3 py-1 text-sm transition-colors hover:border-[var(--gold)]" style={{ borderColor: 'var(--line)' }}>
                  {title.title}{basis === 'signed' && <span className="gold" title="تاريخ الكتابة تحت اسم الشيخ"> *</span>}
                </button>
              </li>
            ))}
          </ul>
          {cur.books.some((b) => b.basis === 'signed') && <p className="mt-2 text-xs muted">* لا تاريخ طبعة أولى في النسخة، فالسنة هي تاريخ كتابته تحت اسم الشيخ.</p>}
        </div>
      </div>
    </div>
  );
}
