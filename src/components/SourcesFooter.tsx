import { profile } from '../data/profile';
import { NOOR_AUTHOR_PAGES, sourceHref, sources } from '../data/sources';
import { scrollToTarget } from '../lib/scroll';
import { ArabesqueBand, SectionTitle } from './Ornaments';

export function Sources() {
  return (
    <section id="sources" aria-labelledby="sources-title" className="section">
      <SectionTitle id="sources-title" title="المصادر" icon="sources" />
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
      <div className="card mt-10 p-5 text-sm leading-7">
        <p>اعتمد هذا الموقع على مصادر منشورة على الإنترنت حتى ديسمبر 2026. المصدر الأساسي للسيرة ترجمة منشورة سنة 2005.</p>
      </div>
      <p className="mt-10 text-center font-callig text-xl font-bold leading-loose gold md:text-2xl md:leading-loose">
        <span className="block">والحمد لله رب العالمين.</span>
        <span className="block text-balance">وصلى الله وسلم وبارك على نبينا محمد وعلى آله وصحبه أجمعين.</span>
      </p>
      <p className="muted mt-6 text-center font-callig text-[13px]">اعتنى به أيوب، عفا الله عنه</p>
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
        <a href={sourceHref(NOOR_AUTHOR_PAGES[1])} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">صفحة المؤلف على مكتبة نور</a>
        <button onClick={() => scrollToTarget(0)} className="btn-ghost text-sm" aria-label="العودة للأعلى">
          العودة للأعلى
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
      </div>
    </footer>
  );
}
