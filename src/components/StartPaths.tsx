import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { categoryById } from '../data/books';
import { readingPaths } from '../data/paths';
import { openBookFrom } from '../lib/bookLink';
import BookCover from './BookCover';
import SectionIcon from './SectionIcon';

/** «من أين أبدأ؟»: five short reading paths, five books each, in reading order. */
export default function StartPaths() {
  const [id, setId] = useState(readingPaths[0].id);
  const path = readingPaths.find((p) => p.id === id)!;

  return (
    <section id="paths" aria-labelledby="paths-title" className="section scroll-mt-16 !pt-6">
      <h3 id="paths-title" className="mb-2 flex items-center gap-2.5 font-display text-2xl font-bold gold"><SectionIcon id="paths" />من أين أبدأ؟</h3>
      <p className="mb-5 muted">اختر موضوعًا، ثم ابدأ بالكتاب الأول.</p>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="مسارات القراءة">
        {readingPaths.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={p.id === id} aria-controls="path-panel" className="chip" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
            {p.title}
          </button>
        ))}
      </div>

      <div id="path-panel" role="tabpanel" aria-label={path.title} className="card relative overflow-hidden p-5 md:p-7">
        <AnimatePresence mode="wait">
          <motion.div key={path.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <p className="mb-5 text-sm muted">{path.line}</p>
            <ol className="relative grid gap-4 sm:grid-cols-5 sm:gap-5">
              {/* the path line behind the steps */}
              <span aria-hidden="true" className="absolute bottom-6 top-6 start-[18px] border-s-2 border-dashed sm:bottom-auto sm:start-[10%] sm:end-[10%] sm:top-[18px] sm:border-s-0 sm:border-t-2"
                style={{ borderColor: 'color-mix(in srgb, var(--gold) 45%, transparent)' }} />
              {path.books.map((b, i) => (
                <li key={b.slug} className="relative flex items-center gap-4 sm:flex-col sm:items-center sm:gap-3 sm:text-center">
                  <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-sm font-bold"
                    style={{ background: 'var(--gold)', color: '#1B1B1B' }} aria-hidden="true">
                    {/* Aref Ruqaa digits sit low in their line */}
                    <span className="-translate-y-[3px]">{(i + 1).toLocaleString('ar-EG')}</span>
                  </span>
                  <button type="button" onClick={(e) => openBookFrom(b.slug, e.currentTarget.querySelector('[data-cover]') ?? e.currentTarget)} aria-haspopup="dialog" aria-label={`الخطوة ${i + 1}: افتح كتاب ${b.title}`}
                    className="group flex min-w-0 flex-1 items-center gap-3 text-start sm:w-full sm:flex-col sm:text-center">
                    <span data-cover className="w-14 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 sm:w-24">
                      <BookCover title={b.title} color={categoryById(b.category).color} image={b.cover} size="sm" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-bold leading-7 group-hover:underline" style={{ color: 'var(--accent)' }}>{b.title}</span>
                      {b.pages ? <span className="block text-xs muted">{b.pages} صفحة</span> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-3 text-xs muted">* هذه المسارات اقتراح من الموقع بحسب عناوين الكتب، وليست من اختيار المؤلف.</p>
    </section>
  );
}
