import { useEffect, useState } from 'react';
import { scrollToTarget } from '../lib/scroll';

const links = [
  { href: '#timeline', label: 'رحلة العمر' },
  { href: '#bookshelf', label: 'المكتبة' },
  { href: '#tree', label: 'الشيوخ والتلاميذ' },
  { href: '#fields', label: 'مجالات التأليف' },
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
      <nav aria-label="التنقل الرئيسي" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollToTarget(0); }} className="font-callig text-xl font-bold gold-shimmer">
          محمد شومان الرملي
        </a>
        <ul className="hidden gap-6 text-sm md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => { e.preventDefault(); scrollToTarget(l.href); }} className="muted hover:text-[var(--gold-text)]">{l.label}</a>
            </li>
          ))}
        </ul>
        <button onClick={toggle} aria-label={dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'} className="rounded-full border p-2" style={{ borderColor: 'var(--line)' }}>
          {dark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          )}
        </button>
      </nav>
    </header>
  );
}
