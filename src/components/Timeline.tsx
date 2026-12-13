import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { timeline, type TimelineEntry } from '../data/timeline';
import { useIsMobile, useLocalStorage, useReducedMotion } from '../lib/hooks';
import { gsap, ScrollTrigger, scrollToTarget } from '../lib/scroll';
import { toEastern } from '../lib/arabic';
import LifeCharacter, { StageIcon } from './LifeCharacter';
import Decor from './Decor';
import SourceTip from './SourceTip';
import BooksPerYear from './BooksPerYear';
import { booksByYear } from '../data/bookYears';
import { Rosette, TitleOrnament, starPoints } from './Ornaments';

const isYear = (l: string) => /^\d{4}$/.test(l);
const displayLabel = (l: string) => (isYear(l) ? toEastern(l) : l);
/** Books dated to a card's Hijri year (see BooksPerYear). */
const perHijri = new Map(booksByYear().years.map((y) => [y.hijri, y.books.length]));

function Card({ e, compact = false }: { e: TimelineEntry; compact?: boolean }) {
  return (
    <article className={`card relative flex h-full flex-col p-5 shadow-sm ${compact ? '' : 'md:p-6'}`} aria-label={`${e.label}: ${e.title}`}>
      <div className="mb-1 flex items-start justify-between gap-3">
        <Decor kind={e.decor} />
        <SourceTip ids={e.sourceIds} align="end" />
      </div>
      <p className={`font-display font-bold leading-tight gold ${isYear(e.label) ? 'text-5xl' : 'text-3xl'}`}>
        {displayLabel(e.label)}
        {e.hijri && <span className="ms-2 align-middle font-body text-sm font-normal muted">({e.hijri})</span>}
      </p>
      <h3 className="mt-1 text-xl font-bold" style={{ color: 'var(--accent)' }}>{e.title}</h3>
      {e.isUploadDate && (
        <span className="mt-2 inline-block w-fit rounded-full px-3 py-0.5 text-xs" style={{ background: 'var(--bg-2)' }}>
          رُفع على مكتبة نور
        </span>
      )}
      <p className="mt-2 text-[15px] leading-8">{e.body}</p>
      {!!(e.hijri && perHijri.get(parseInt(e.hijri))) && (
        <p className="mt-auto pt-2 text-sm gold">كتب هذه السنة: {toEastern(perHijri.get(parseInt(e.hijri!))!)}</p>
      )}
    </article>
  );
}

function Settings({ hidden, setHidden }: { hidden: boolean; setHidden: (v: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="إعدادات الخط الزمني"
        className="grid h-10 w-10 place-items-center rounded-full border" style={{ borderColor: 'var(--line)', background: 'var(--card)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      </button>
      {open && (
        <div className="card absolute end-0 top-12 z-40 w-56 p-3 text-sm shadow-xl">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={hidden} onChange={(ev) => setHidden(ev.target.checked)} className="h-4 w-4 accent-[#C9A24A]" />
            إخفاء الشخصية
          </label>
          <p className="mt-1 text-xs muted">تُستبدل الشخصية بأيقونات: مهد، قلم، كتاب، كتابة.</p>
        </div>
      )}
    </div>
  );
}

function ProgressDots({ active, onJump, fillRef }: { active: number; onJump: (i: number) => void; fillRef?: React.RefObject<HTMLDivElement> }) {
  return (
    <div className="relative mx-auto w-full max-w-4xl px-4">
      <div className="absolute inset-x-4 top-[9px] h-px" style={{ background: 'var(--line)' }} />
      <div ref={fillRef} className="absolute start-4 top-[9px] h-px bg-gold" style={{ width: '0%' }} />
      <ol className="relative flex justify-between" aria-label="محطات الخط الزمني">
        {timeline.map((e, i) => (
          <li key={e.id} className="flex flex-col items-center">
            <button onClick={() => onJump(i)} aria-label={`انتقل إلى: ${e.label}، ${e.title}`} aria-current={i === active ? 'step' : undefined}
              className={`grid h-[20px] w-[20px] place-items-center rounded-full transition-transform duration-500 ${i === active ? 'scale-150 rotate-45' : 'hover:scale-125'}`}>
              <svg viewBox="-10 -10 20 20" className="h-full w-full" aria-hidden="true">
                <polygon points={starPoints(8, 9.5, 5)} fill={i === active ? 'var(--gold)' : 'var(--bg)'} stroke="var(--gold)" strokeWidth="1.4" />
              </svg>
            </button>
            <span className={`mt-1 hidden text-[11px] sm:block ${i === active ? 'gold font-semibold' : 'muted'}`}>
              {isYear(e.label) ? e.label : e.label.replace('سنوات ', '')}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const Heading = () => (
  <div>
    <TitleOrnament start />
    <h2 id="timeline-title" className="section-title">رحلة العمر</h2>
    <p className="muted">محطات موثّقة من سيرته.</p>
  </div>
);

/** Desktop: pinned section, vertical scroll drives a horizontal RTL track. */
function PinnedTimeline({ hidden, setHidden }: { hidden: boolean; setHidden: (v: boolean) => void }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const roseRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useLayoutEffect(() => {
    const track = trackRef.current!;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-card]'));
    let idle: ReturnType<typeof setTimeout>;
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const update = () => {
      const vw = window.innerWidth;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - vw / 2);
        const t = Math.max(0, 1 - Math.abs(d) / (vw * 0.55));
        c.style.opacity = String(0.2 + 0.8 * t);
        c.style.transform = `translateY(${(1 - t) * 50}px) scale(${0.92 + 0.08 * t})`;
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      });
      if (best !== activeRef.current) { activeRef.current = best; setActive(best); }
    };

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, { x: () => distance(), ease: 'none' }); // RTL: move right to reveal later (left) cards
      stRef.current = ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top top',
        end: () => '+=' + distance(),
        pin: true,
        scrub: 0.6,
        animation: tween,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          update();
          setProgress(self.progress);
          if (roseRef.current) roseRef.current.style.transform = `translate(-50%, -50%) rotate(${self.progress * 270}deg)`;
          if (fillRef.current) fillRef.current.style.width = `calc(${self.progress * 100}% - ${self.progress * 2}rem)`;
          const el = charRef.current;
          if (el) {
            el.classList.add('walking'); el.classList.remove('idle');
            el.style.setProperty('--flip', self.direction === -1 ? '-1' : '1');
            clearTimeout(idle);
            idle = setTimeout(() => { el.classList.remove('walking'); el.classList.add('idle'); }, 180);
          }
        },
        onRefresh: update,
      });
    }, pinRef);
    update();
    return () => { clearTimeout(idle); ctx.revert(); };
  }, []);

  const jump = (i: number) => {
    const st = stRef.current; const track = trackRef.current;
    if (!st || !track) return;
    const card = track.querySelectorAll<HTMLElement>('[data-card]')[i];
    const r = card.getBoundingClientRect();
    const curX = Number(gsap.getProperty(track, 'x')) || 0;
    const needX = curX - (r.left + r.width / 2 - window.innerWidth / 2);
    const dist = Math.max(1, track.scrollWidth - window.innerWidth);
    const p = Math.min(1, Math.max(0, needX / dist));
    scrollToTarget(st.start + p * (st.end - st.start));
  };

  const stage = timeline[active].stage;

  return (
    <div ref={pinRef} className="relative flex h-screen flex-col overflow-hidden pt-20">
      {/* large rosette that turns as you travel through the years */}
      <div ref={roseRef} className="pointer-events-none absolute left-1/2 top-1/2 h-[95vh] w-[95vh] opacity-[0.10]" style={{ transform: 'translate(-50%, -50%)' }} aria-hidden="true">
        <Rosette className="h-full w-full" spin={false} />
      </div>
      <div className="relative mx-auto flex w-full max-w-6xl items-start justify-between px-5">
        <Heading />
        <Settings hidden={hidden} setHidden={setHidden} />
      </div>

      <div className="relative flex flex-1 flex-col justify-center">
        <div ref={trackRef} className="flex items-end gap-10 will-change-transform"
          style={{ paddingInline: 'calc(50vw - 190px)', width: 'max-content' }}>
          {timeline.map((e) => (
            <div key={e.id} data-card className="w-[380px] shrink-0" style={{ transition: 'opacity .2s' }}>
              <Card e={e} />
              <div className="mx-auto mt-2 flex flex-col items-center" aria-hidden="true">
                <div className="h-4 w-px bg-gold/60" />
                <svg viewBox="-10 -10 20 20" className="h-4 w-4"><polygon points={starPoints(8, 9, 4.5)} fill="var(--gold)" /></svg>
              </div>
            </div>
          ))}
        </div>

        {/* walking zone: golden line + character */}
        <div className="relative mt-1 h-[120px]">
          <div className="absolute inset-x-0 bottom-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, var(--gold) 15%, var(--gold) 85%, transparent)' }} />
          <div ref={charRef} className="idle absolute bottom-0 left-1/2 h-[120px] w-[90px] -translate-x-1/2" style={{ color: 'var(--accent)' }}>
            <div style={{ transform: 'scaleX(var(--flip, 1))', height: '100%' }}>
              <LifeCharacter stage={stage} progress={progress} hidden={hidden} className="h-full w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="pb-6 pt-4">
        <ProgressDots active={active} onJump={jump} fillRef={fillRef} />
      </div>
    </div>
  );
}

/** Mobile: native horizontal scroll with snap; character shrinks and sits above the cards. */
function SwipeTimeline({ hidden, setHidden }: { hidden: boolean; setHidden: (v: boolean) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sc = scroller.current!;
    let idle: ReturnType<typeof setTimeout>;
    const on = () => {
      const mid = sc.getBoundingClientRect().left + sc.clientWidth / 2;
      let best = 0, bestD = Infinity;
      sc.querySelectorAll<HTMLElement>('[data-card]').forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive(best);
      const el = charRef.current;
      if (el) {
        el.classList.add('walking'); el.classList.remove('idle');
        clearTimeout(idle);
        idle = setTimeout(() => { el.classList.remove('walking'); el.classList.add('idle'); }, 160);
      }
    };
    sc.addEventListener('scroll', on, { passive: true });
    return () => { sc.removeEventListener('scroll', on); clearTimeout(idle); };
  }, []);

  const jump = (i: number) => {
    scroller.current?.querySelectorAll<HTMLElement>('[data-card]')[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div className="py-20">
      <div className="mb-6 flex items-start justify-between px-5">
        <Heading />
        <Settings hidden={hidden} setHidden={setHidden} />
      </div>
      <div ref={charRef} className="idle mx-auto h-24 w-20" style={{ color: 'var(--accent)' }}>
        <LifeCharacter stage={timeline[active].stage} progress={active / (timeline.length - 1)} hidden={hidden} className="h-full w-full" />
      </div>
      <div className="mx-5 mb-4 h-px bg-gold/70" />
      <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[10vw] pb-4" tabIndex={0} aria-label="الخط الزمني، اسحب أفقياً">
        {timeline.map((e) => (
          <div key={e.id} data-card className="w-[80vw] shrink-0 snap-center">
            <Card e={e} compact />
          </div>
        ))}
      </div>
      <ProgressDots active={active} onJump={jump} />
    </div>
  );
}

/** Reduced motion: static vertical list. */
function StaticTimeline() {
  return (
    <div className="section">
      <Heading />
      <ol className="relative mt-10 space-y-6 border-s-2 ps-8" style={{ borderColor: 'var(--gold)' }}>
        {timeline.map((e) => (
          <li key={e.id} className="relative">
            <span className="absolute -start-[3.1rem] top-4 grid h-9 w-9 place-items-center rounded-full border-2 gold" style={{ borderColor: 'var(--gold)', background: 'var(--bg)' }}>
              <StageIcon stage={e.stage} className="h-5 w-5" />
            </span>
            <Card e={e} compact />
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Timeline() {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const [hidden, setHidden] = useLocalStorage('hideCharacter', false);
  return (
    <section id="timeline" aria-labelledby="timeline-title" className="relative">
      {reduce ? <StaticTimeline /> : mobile ? <SwipeTimeline hidden={hidden} setHidden={setHidden} /> : <PinnedTimeline hidden={hidden} setHidden={setHidden} />}
      <BooksPerYear />
    </section>
  );
}
