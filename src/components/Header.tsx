import { useEffect, useState } from 'react';
import { OPEN_SEARCH, scrollToTarget } from '../lib/scroll';
import { promptInstall, useInstall } from '../lib/install';
import { copyText } from './QuoteActions';

/** «ثبّت التطبيق»: shown only when the browser can install the site, or on iPhone / iPad with how-to. */
function InstallButton() {
  const mode = useInstall();
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (!hint) return;
    const off = () => setHint(false);
    const t = setTimeout(() => window.addEventListener('click', off, { once: true }), 0);
    return () => { clearTimeout(t); window.removeEventListener('click', off); };
  }, [hint]);
  if (!mode) return null;
  return (
    <div className="relative">
      <button type="button" onClick={() => (mode === 'prompt' ? promptInstall() : setHint((h) => !h))} aria-expanded={mode === 'ios' ? hint : undefined}
        aria-label="ثبّت التطبيق"
        className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border text-sm sm:px-3" style={{ borderColor: 'var(--line)' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M12 7v7M9 11l3 3 3-3M10 18h4" /></svg>
        <span className="hidden sm:inline">ثبّت التطبيق</span>
      </button>
      {hint && (
        <p role="status" className="card absolute end-0 top-full mt-2 w-64 p-3 text-sm leading-7 shadow-xl">
          اضغط زر المشاركة
          <svg className="mx-1 inline h-4 w-4 align-[-3px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8" /></svg>
          في Safari، ثم اختر «إضافة إلى الشاشة الرئيسية».
        </p>
      )}
    </div>
  );
}

const SITE_URL = 'https://ayoub-abuhamdeh.github.io/MohammadShoman/'; // same as the canonical link in index.html

/** Shares the site itself: the phone's own share menu where there is one, otherwise copies the link. */
function ShareButton() {
  const [note, setNote] = useState('');
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 2200); return () => clearTimeout(t); }, [note]);
  const share = async () => {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: document.title, url: SITE_URL }); } catch { /* closed the share menu */ }
      return;
    }
    if (await copyText(SITE_URL)) setNote('تم نسخ رابط التطبيق');
    else window.prompt('انسخ رابط التطبيق:', SITE_URL);
  };
  return (
    <div className="relative shrink-0">
      <button type="button" onClick={share} aria-label="شارك التطبيق" title="شارك التطبيق" className="grid h-11 w-11 place-items-center rounded-full border" style={{ borderColor: 'var(--line)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="18" cy="5" r="2.8" /><circle cx="6" cy="12" r="2.8" /><circle cx="18" cy="19" r="2.8" /><path d="M8.5 10.6l7-4.1M8.5 13.4l7 4.1" /></svg>
      </button>
      <span role="status">{note && <span className="card absolute end-0 top-full mt-2 whitespace-nowrap px-3 py-2 text-sm shadow-xl">{note}</span>}</span>
    </div>
  );
}

const links = [
  { href: '#bookshelf', label: 'المكتبة' },
  { href: '#fields', label: 'مجالات التأليف' },
  { href: '#about', label: 'عن الشيخ' },
  { href: '#timeline', label: 'رحلة العمر' },
  { href: '#tree', label: 'الشيوخ والتلاميذ' },
  { href: '#sources', label: 'المصادر' },
];

export default function Header() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all ${scrolled ? 'backdrop-blur-md shadow-sm' : ''}`}
      style={{ background: scrolled ? 'color-mix(in srgb, var(--bg) 85%, transparent)' : 'transparent' }}>
      <nav aria-label="التنقل الرئيسي" className="mx-auto flex max-w-6xl items-center justify-between px-3 py-2.5 sm:px-5">
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollToTarget(0); }} className="whitespace-nowrap font-callig text-lg font-bold gold-shimmer sm:text-xl">
          محمد شومان الرملي
        </a>
        <ul className="hidden gap-6 text-sm md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => { e.preventDefault(); scrollToTarget(l.href); }} className="muted hover:text-[var(--gold-text)]">{l.label}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 sm:gap-2">
        <InstallButton />
        <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH))} aria-label="ابحث عن كتاب" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border" style={{ borderColor: 'var(--line)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        </button>
        <button onClick={toggle} aria-label={dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border" style={{ borderColor: 'var(--line)' }}>
          {dark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          )}
        </button>
        <ShareButton />
        </div>
      </nav>
    </header>
  );
}
