import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categories, categoryById, libraryTitles, type CategoryId } from '../data/books';
import { sourceHref } from '../data/sources';
import { normalizeArabic } from '../lib/arabic';
import { useReducedMotion } from '../lib/hooks';
import BookCover from './BookCover';

function TiltCard({ children, href, label }: { children: React.ReactNode; href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const move = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(700px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateZ(6px)`;
  };
  const leave = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <a ref={ref} href={href} target="_blank" rel="noopener noreferrer" onMouseMove={move} onMouseLeave={leave} aria-label={label}
      className="block transition-transform duration-200 will-change-transform [transform-style:preserve-3d]">
      {children}
    </a>
  );
}

export default function Library({ filter, setFilter }: { filter: CategoryId | 'all'; setFilter: (f: CategoryId | 'all') => void }) {
  const [q, setQ] = useState('');
  const nq = normalizeArabic(q);
  const list = useMemo(
    () => libraryTitles.filter((t) => (filter === 'all' || t.category === filter) && (!nq || normalizeArabic(t.title).includes(nq))),
    [filter, nq],
  );

  return (
    <section id="library" aria-labelledby="library-title" className="section pt-0">
      <h3 id="library-title" className="mb-2 font-display text-2xl font-bold gold">المكتبة الكاملة</h3>
      <p className="mb-6 muted">{libraryTitles.length} إدراجاً على مكتبة نور. اضغط على أي كتاب لفتح صفحته على مكتبة نور للقراءة والتحميل.</p>

      <div className="card mb-8 p-4 md:p-5">
        {/* row 1: search + result count */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">ابحث في العناوين</span>
            <svg className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في العناوين…"
              className="w-full rounded-full border py-2.5 pe-5 ps-11 outline-none focus:border-[var(--gold)]"
              style={{ background: 'var(--bg)', borderColor: 'var(--line)' }} />
          </label>
          <p className="shrink-0 text-sm muted sm:w-28 sm:text-end" aria-live="polite">{list.length} نتيجة</p>
        </div>
        {/* row 2: categories */}
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--line)' }} role="group" aria-label="تصفية حسب التصنيف">
          <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>الكل</button>
          {categories.map((c) => (
            <button key={c.id} className="chip" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.label}</button>
          ))}
        </div>
        <p className="mt-3 text-xs muted">* التصنيف مبني على العنوان فقط، وليس من المصدر.</p>
      </div>
      <motion.ul layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence mode="popLayout">
          {list.map((t) => {
            const c = categoryById(t.category);
            return (
              <motion.li layout key={`${t.noorPage}-${t.title}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }}>
                <TiltCard href={sourceHref(t.noorUrl)} label={`${t.title}، يفتح صفحة الكتاب على مكتبة نور`}>
                  <BookCover title={t.title} color={c.color} image={t.cover} size="sm" />
                  <span className="mt-2 flex items-center justify-between gap-2 text-[11px] muted">
                    <span className="truncate">{c.label}</span>
                    <span className="shrink-0 gold">مكتبة نور ↗</span>
                  </span>
                </TiltCard>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
      {list.length === 0 && <p className="py-10 text-center muted">لا توجد نتائج.</p>}
    </section>
  );
}
