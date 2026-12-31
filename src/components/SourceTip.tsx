import Icon from './Icon';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { sourceById, sourceHref } from '../data/sources';

const W = 300; // popup width
const GAP = 8;

/**
 * "المصدر" button + popup listing the source names and links.
 * The popup is rendered in a portal (never clipped by cards / pinned sections),
 * positioned next to the button, flipped above when there is no room below,
 * kept on screen, and follows the button while the page or timeline moves.
 * Hover opens it (with a grace delay so the pointer can move into it); click pins it.
 * Esc, a click outside, or the close button dismiss it.
 */
export default function SourceTip({ ids }: { ids: string[]; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; above: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const id = useId();
  const list = ids.map(sourceById).filter((s): s is NonNullable<typeof s> => !!s);

  const place = useCallback(() => {
    const b = btn.current?.getBoundingClientRect();
    if (!b) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    if (b.bottom < 0 || b.top > vh || b.right < 0 || b.left > vw) { setOpen(false); setPinned(false); return; }
    const h = pop.current?.offsetHeight ?? 160;
    const above = b.bottom + GAP + h > vh - 8 && b.top - GAP - h > 8;
    const top = above ? b.top - GAP - h : b.bottom + GAP;
    // RTL: align popup's right edge with the button's right edge, then keep inside the viewport
    const left = Math.min(Math.max(8, b.right - W), vw - W - 8);
    setPos({ top, left, above });
  }, []);

  const show = () => { clearTimeout(closeTimer.current); setOpen(true); };
  const hideSoon = () => { if (pinned) return; clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setOpen(false), 220); };
  const close = useCallback(() => { clearTimeout(closeTimer.current); setOpen(false); setPinned(false); }, []);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const follow = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); btn.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!btn.current?.contains(t) && !pop.current?.contains(t)) close();
    };
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, place, close]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label={`المصدر: ${list.map((s) => s.name).join('، ')}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        onClick={() => { if (pinned) close(); else { show(); setPinned(true); } }}
        className={`group inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-5 transition-colors ${open ? 'bg-gold text-ink' : 'gold hover:bg-gold/10'}`}
        style={{ borderColor: 'var(--gold)' }}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
          <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
          <path d="M9 8h7M9 12h5" />
        </svg>
        <span>المصدر</span>
      </button>
      {createPortal(
        open && (
            <div
              ref={pop}
              id={id}
              role="dialog"
              aria-label="المصادر"
              dir="rtl"
              onMouseEnter={show}
              onMouseLeave={hideSoon}
              className="card tip-pop fixed z-[95] p-4 text-sm shadow-2xl"
              style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: W }}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-display font-bold gold">المصدر</span>
                <button type="button" onClick={close} aria-label="إغلاق" className="grid h-6 w-6 place-items-center rounded-full text-xs muted hover:text-[var(--fg)]"><Icon name="close" size={12} /></button>
              </div>
              <ul className="space-y-2">
                {list.map((s) => (
                  <li key={s.id}>
                    <a href={sourceHref(s.url)} target="_blank" rel="noopener noreferrer"
                      className="flex items-start gap-2 rounded-lg p-2 leading-6 transition-colors hover:bg-[color-mix(in_srgb,var(--gold)_12%,transparent)]">
                      <span className="mt-0.5 shrink-0 rounded bg-gold/15 px-1.5 text-[10px] font-semibold gold">{s.id}</span>
                      <span className="flex-1">{s.name}</span>
                      <svg viewBox="0 0 24 24" className="mt-1 h-3.5 w-3.5 shrink-0 gold" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" /></svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
        ),
        document.body,
      )}
    </>
  );
}
