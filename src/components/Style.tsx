import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SectionTitle, starPoints } from './Ornaments';
import SourceTip from './SourceTip';

const traits = [
  {
    title: 'الجمع بين التحقيق العلمي والرقائق',
    body: 'يتميز أسلوبه بدمج التأصيل الشرعي الصارم والاعتماد على الأحاديث الصحيحة، خاصة أحكام العلامة الألباني الذي استفاد منه علماً كثيراً، مع الأسلوب الوعظي الرقيق الذي يخاطب القلوب، كما يظهر في كتب مثل «الخوف من الله» و«دموع القراء».',
  },
  {
    title: 'وضوح التأثر بمدرسة ابن تيمية وابن القيم',
    body: 'يظهر هذا التأثر جلياً في كثرة نقوله عنهما، وفي محاكاته لطريقة ابن القيم في حسن التقسيم، واستنباط الحكم والفوائد من النصوص، وتقديم المعاني الإيمانية في قوالب مرتبة تسهل على القارئ استيعابها.',
  },
  {
    title: 'التركيز الموضوعي وعدم الاستطراد',
    body: 'يميل المؤلف في رسائله وكتبه إلى حصر البحث في موضوع محدد والإحاطة بجوانبه دون تشعب يشتت القارئ، وهو ما يجعل مؤلفاته مناسبة لطلاب العلم وعامة القراء على حد سواء.',
  },
  {
    title: 'الوضوح والصرامة في الطرح',
    body: 'يتسم طرحه بالوضوح العقدي والمنهجي المستمد من تتلمذه على مشايخ المدرسة السلفية، وتأثره بابن تيمية وتلميذه ابن القيم، مع حرصه على تنقية الرقائق والمواعظ من القصص الواهية والأحاديث الضعيفة والموضوعة.',
  },
];

function Trait({ t }: { t: (typeof traits)[number] }) {
  return (
    <li className="flex gap-4">
      <svg viewBox="-10 -10 20 20" className="mt-1.5 h-4 w-4 shrink-0" aria-hidden="true">
        <polygon points={starPoints(8, 9.5, 5)} fill="var(--gold)" />
      </svg>
      <div>
        <h3 className="text-lg font-bold" style={{ color: 'var(--accent)' }}>{t.title}</h3>
        <p className="mt-1 text-[15px] leading-8">{t.body}</p>
      </div>
    </li>
  );
}

/** "منهجه في التأليف": an intro with the first trait, the rest open on demand. */
export default function Style() {
  const [open, setOpen] = useState(false);
  const moreId = useId();
  const [first, ...rest] = traits;

  return (
    <section id="style" aria-labelledby="style-title" className="section">
      <SectionTitle id="style-title" title="منهجه في التأليف" icon="style" />
      <article className="card relative p-6 md:p-8">
        <span className="absolute end-4 top-4"><SourceTip ids={['S1']} align="end" /></span>
        <p className="font-display pt-8 text-xl leading-10 md:pe-24 md:pt-0 md:text-2xl" style={{ color: 'var(--accent)' }}>
          تلتقي في كتبه الصنعة الحديثية الدقيقة مع الروح الوعظية المؤثرة التي تميز بها علماء المدرسة السلفية الكبار.
        </p>
        <p className="mt-3 muted">
          من خلال استقراء منهجه ومؤلفاته المنشورة في مكتبة نور والمكتبة الشاملة، يمكن تلخيص سمات أسلوبه في النقاط التالية:
        </p>

        <ul className="mt-6 space-y-6">
          <Trait t={first} />
        </ul>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={moreId} key="more"
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }} className="overflow-hidden">
              <ul className="space-y-6 pt-6">
                {rest.map((t) => <Trait key={t.title} t={t} />)}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={moreId}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold gold hover:underline">
          {open ? 'إخفاء' : `اقرأ المزيد (${rest.length} سمات أخرى)`}
          <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true">
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </article>
    </section>
  );
}
