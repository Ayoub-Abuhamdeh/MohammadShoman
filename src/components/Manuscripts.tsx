import { motion } from 'framer-motion';
import { STATUS_LABELS, works2005, type ManuscriptStatus } from '../data/manuscripts';
import SourceTip from './SourceTip';

const LISTED: ManuscriptStatus[] = ['printed', 'inPressIbnAffan', 'inPressBaytAlAfkar'];

export default function Manuscripts() {
  return (
    <section aria-labelledby="w2005-title" className="section pt-0">
      {/* §7: works as the 2005 biography listed them */}
      <div className="mb-4 flex items-center gap-3">
        <h3 id="w2005-title" className="font-display text-2xl font-bold gold">مؤلفاته كما ذكرتها ترجمة 2005</h3>
        <SourceTip ids={['S1']} />
      </div>
      <p className="mb-6 text-sm muted">الحالة المذكورة هي حالتها سنة 2005.</p>
      <div className="mb-14 grid gap-4 md:grid-cols-3">
        {LISTED.map((st, i) => (
          <motion.div key={st} className="card p-5" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
            <p className="mb-3 font-display font-bold" style={{ color: 'var(--accent)' }}>{STATUS_LABELS[st]}</p>
            <ul className="space-y-1 text-sm">
              {works2005[st].map((t) => (
                <li key={t} className="flex gap-2"><span className="gold" aria-hidden="true">۞</span>{t}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-3">
        <h3 id="ms-title" className="font-display text-2xl font-bold gold">مخطوطات سنة 2005</h3>
        <SourceTip ids={['S1']} />
      </div>
      <p className="mb-6 text-sm muted">كتب ذكرتها ترجمة 2005 مخطوطةً، ولا روابط لها.</p>
      <ol aria-labelledby="ms-title" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
        {works2005.manuscript.map((t, i) => {
          // "title (note)" -> title, with the note on its own line
          const m = t.match(/^(.*?)\s*\((.+)\)$/);
          const title = m ? m[1] : t;
          const note = m?.[2];
          return (
            <motion.li key={t} initial={{ opacity: 0, y: 24, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 0.8 : -0.8 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }} whileHover={{ y: -6, rotate: 0 }}
              className={`relative flex min-h-[200px] flex-col items-center overflow-hidden rounded-lg px-4 pb-4 pt-6 text-center shadow-lg sm:min-h-[220px]${i === works2005.manuscript.length - 1 && i % 2 === 0 ? ' col-span-2 sm:col-span-1' : ''}`}
              style={{
                background: `repeating-linear-gradient(to bottom, transparent 0 27px, color-mix(in srgb, var(--gold) 14%, transparent) 27px 28px),
                  linear-gradient(160deg, color-mix(in srgb, var(--gold) 16%, var(--card)), color-mix(in srgb, var(--gold) 5%, var(--card)))`,
                border: '1px solid color-mix(in srgb, var(--gold) 38%, transparent)',
              }}>
              {/* folded corner */}
              <span aria-hidden="true" className="absolute left-0 top-0 h-7 w-7"
                style={{ background: 'linear-gradient(135deg, var(--bg) 50%, color-mix(in srgb, var(--gold) 35%, var(--card)) 50%)', boxShadow: '2px 2px 4px rgb(0 0 0 / 0.15)' }} />
              <span aria-hidden="true" className="mb-4 flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-bold gold"
                style={{ border: '1px solid color-mix(in srgb, var(--gold) 55%, transparent)' }}>
                {(i + 1).toLocaleString('ar-EG')}
              </span>
              <p className="font-display text-lg font-bold leading-8 sm:text-xl" style={{ color: 'var(--accent)' }}>{title}</p>
              {note && <p className="mt-1 text-xs muted">{note}</p>}
              <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs gold">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 4c-6 1-11 6-13 13l-2 3 3-2c7-2 12-7 12-14Z" /><path d="M7 17 13 11" />
                </svg>
                مخطوطة · 2005
              </p>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
