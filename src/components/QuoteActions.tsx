import Icon from './Icon';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Quote } from '../data/quotes';
import { backdrops, drawQuote, palettes, quoteText } from '../lib/quoteImage';
import { lockScroll, unlockScroll } from '../lib/scroll';

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older phones: below */ }
  const t = document.createElement('textarea');
  t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.append(t); t.select();
  const ok = document.execCommand('copy');
  t.remove();
  return ok;
}

/** «نسخ» copies the فائدة as text; «صورة» makes a coloured picture of it to share, save or copy. */
export default function QuoteActions({ q }: { q: Quote }) {
  const [note, setNote] = useState('');
  const [image, setImage] = useState(false);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 2000); return () => clearTimeout(t); }, [note]);
  useEffect(() => setNote(''), [q]);
  return (
    <div className="flex items-center justify-center gap-2">
      <button type="button" className="btn-ghost min-h-11 px-4 py-1.5 text-sm" onClick={async () => setNote((await copyText(quoteText(q))) ? 'تم النسخ' : 'تعذّر النسخ')}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{note === 'تم النسخ' ? <path d="M5 13l4 4L19 7" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>}</svg>
        <span aria-live="polite">{note || 'نسخ الفائدة'}</span>
      </button>
      <button type="button" className="btn-ghost min-h-11 px-4 py-1.5 text-sm" aria-haspopup="dialog" onClick={() => setImage(true)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M4 18l5-5 3 3 4-4 4 4" /></svg>
        صورة
      </button>
      {image && <QuoteImage q={q} onClose={() => setImage(false)} />}
    </div>
  );
}

function QuoteImage({ q, onClose }: { q: Quote; onClose: () => void }) {
  const [p, setP] = useState(palettes[0]);
  const [b, setB] = useState(backdrops[0]);
  const [img, setImg] = useState<{ blob: Blob; url: string; file: File } | null>(null);
  const [note, setNote] = useState('');
  const btn = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;

  useEffect(() => {
    let off = false, url = '';
    drawQuote(q, p, b).then((blob) => {
      if (off) return;
      url = URL.createObjectURL(blob);
      setImg({ blob, url, file: new File([blob], 'faida.png', { type: 'image/png' }) });
    }, () => { if (!off) setNote('تعذّر عمل الصورة'); });
    return () => { off = true; if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); };
  }, [q, p, b]);

  useEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    lockScroll();
    btn.current?.focus();
    // first in line for Esc (and the phone's back button, see lib/back.ts): only this window closes, not the one under it
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); closeRef.current(); } };
    window.addEventListener('keydown', key, true);
    return () => { unlockScroll(); window.removeEventListener('keydown', key, true); from?.focus?.({ preventScroll: true }); };
  }, []);

  const canShare = !!img && !!navigator.canShare?.({ files: [img.file] });
  const canCopy = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const share = async () => { try { await navigator.share({ files: [img!.file] }); } catch { /* closed the share menu */ } };
  const copy = async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': img!.blob })]); setNote('نُسخت الصورة'); } catch { setNote('تعذّر النسخ. احفظ الصورة بدلًا من ذلك.'); }
  };
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return createPortal(
    <div className="fixed inset-0 z-[95] grid place-items-center bg-black/70 p-3" onClick={(e) => { stop(e); onClose(); }} onTouchStart={stop} onTouchEnd={stop}>
      <div role="dialog" aria-modal="true" aria-label="صورة الفائدة" data-lenis-prevent onClick={stop} className="card flex max-h-full w-full max-w-sm flex-col gap-3 overflow-y-auto p-3 text-center shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="ps-2 font-display text-lg font-bold" style={{ color: 'var(--accent)' }}>صورة الفائدة</p>
          <button ref={btn} type="button" onClick={onClose} aria-label="إغلاق" className="grid h-11 w-11 place-items-center rounded-full border" style={{ borderColor: 'var(--line)' }}><Icon name="close" /></button>
        </div>
        <div className="mx-auto overflow-hidden rounded-xl" style={{ aspectRatio: '4 / 5', width: 'min(100%, 42vh)', minWidth: '12rem', background: p.from }}>
          {img && <img src={img.url} alt={quoteText(q)} className="block h-full w-full" />}
        </div>
        <div className="flex justify-center gap-1" role="group" aria-label="لون الصورة">
          {palettes.map((x) => (
            <button key={x.id} type="button" aria-label={x.label} aria-pressed={x.id === p.id} onClick={() => setP(x)} className="grid h-11 w-11 place-items-center rounded-full">
              <span className="block h-8 w-8 rounded-full border-2" style={{ background: `linear-gradient(135deg, ${x.from}, ${x.to})`, borderColor: x.id === p.id ? 'var(--gold)' : 'var(--line)', boxShadow: x.id === p.id ? '0 0 0 2px var(--gold)' : 'none' }} />
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-1.5" role="group" aria-label="رسمة الخلفية">
          {backdrops.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === b.id} onClick={() => setB(x)} className="min-h-11 rounded-full border-2 px-3.5 text-sm" style={{ borderColor: x.id === b.id ? 'var(--gold)' : 'var(--line)', fontWeight: x.id === b.id ? 700 : 400 }}>{x.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {canShare && <button type="button" className="btn-primary min-h-11 px-5 py-2" onClick={share}>مشاركة</button>}
          {img && <a href={img.url} download="faida.png" className={`${canShare ? 'btn-ghost' : 'btn-primary'} min-h-11 px-4 py-2`}>حفظ</a>}
          {img && canCopy && <button type="button" className="btn-ghost min-h-11 px-4 py-2" onClick={copy}>نسخ الصورة</button>}
        </div>
        <p className="min-h-5 text-xs muted" aria-live="polite">{note}</p>
      </div>
    </div>,
    document.body,
  );
}
