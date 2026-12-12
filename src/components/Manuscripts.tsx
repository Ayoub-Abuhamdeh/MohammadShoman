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
      <ul aria-labelledby="ms-title" className="flex flex-wrap items-end gap-3 border-b-4 pb-1" style={{ borderColor: 'color-mix(in srgb, var(--muted) 40%, transparent)' }}>
        {works2005.manuscript.map((t, i) => (
          <motion.li key={t} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 0.6, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="flex w-16 items-center justify-center rounded-t-sm border border-dashed px-1 py-3 text-center grayscale sm:w-20"
            style={{ height: `${170 + (i % 3) * 18}px`, borderColor: 'var(--muted)', background: 'color-mix(in srgb, var(--muted) 12%, transparent)' }}>
            <span className="font-display text-sm leading-6 [writing-mode:vertical-rl]">{t}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
