import SourceTip from './SourceTip';
import { SectionTitle } from './Ornaments';

const pubs = [
  { name: 'دار ابن عفان', items: 'أحاديث السنن الأربعة الموضوعة، الفرار إلى الله تعالى', ids: ['S4', 'S10'] },
  { name: 'دار الحسن للنشر والتوزيع', items: 'ألهاكم التكاثر', ids: ['S11'] },
  { name: 'مكتبة نور', items: 'النشر الرقمي، ومعظمها "الناشر هو المؤلف"', ids: ['S1'] },
];

export default function Publishers() {
  return (
    <section id="publishers" aria-labelledby="pub-title" className="section">
      <SectionTitle id="pub-title" title="ناشروه" />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {pubs.map((p) => (
          <article key={p.name} className="card relative p-6">
            <span className="absolute end-4 top-4"><SourceTip ids={p.ids} align="end" /></span>
            <h3 className="font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>{p.name}</h3>
            <p className="mt-2 muted">{p.items}</p>
          </article>
        ))}
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm muted">
        بيت الأفكار: ذُكر سنة 2005 ناشراً لكتابين تحت الطبع. <SourceTip ids={['S1']} />
      </p>
    </section>
  );
}
