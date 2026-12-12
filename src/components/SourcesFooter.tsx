import { profile } from '../data/profile';
import { NOOR_AUTHOR_PAGES, sourceHref, sources } from '../data/sources';
import { scrollToTarget } from '../lib/scroll';
import { ArabesqueBand, SectionTitle } from './Ornaments';

export function Sources() {
  return (
    <section id="sources" aria-labelledby="sources-title" className="section">
      <SectionTitle id="sources-title" title="المصادر" />
      <ol className="mt-8 space-y-2 text-sm">
        {sources.map((s) => (
          <li key={s.id} className="flex gap-3">
            <span className="w-10 shrink-0 font-semibold gold">[{s.id}]</span>
            <a href={sourceHref(s.url)} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-4 hover:text-[var(--gold-text)]">
              {s.name}
            </a>
          </li>
        ))}
      </ol>
      <div className="card mt-10 space-y-2 p-5 text-sm leading-7">
        <p>اعتمد هذا الموقع على مصادر منشورة على الإنترنت حتى ديسمبر 2026. المصدر الأساسي للسيرة ترجمة كتبها تلميذه لؤي الجزازي سنة 2005.</p>
        {/* TODO(owner): add a contact method */}
        <p>لمن لديه معلومات موثقة إضافية: <span className="muted">[وسيلة التواصل تُضاف لاحقاً]</span></p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-10">
      <ArabesqueBand />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-10 text-center md:flex-row md:justify-between md:text-start">
        <div>
          <p className="font-callig text-2xl font-bold gold-shimmer">{profile.name}</p>
        </div>
        <a href={sourceHref(NOOR_AUTHOR_PAGES[1])} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">صفحة الشيخ على مكتبة نور</a>
        <button onClick={() => scrollToTarget(0)} className="btn-ghost text-sm" aria-label="العودة للأعلى">
          العودة للأعلى
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
      </div>
    </footer>
  );
}
