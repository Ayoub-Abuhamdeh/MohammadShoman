import Icon from '../components/Icon';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import PageReader from '../components/PageReader';
import { bookGroups, loadMap, type Evidence, type Item, type MapData } from './data';
import { LEVELS, MapScene, type View } from './scene';
import Panel, { Zoom, type Go } from './Panel';
import { normalizeArabic } from '../lib/arabic';

const MODES = [['sanad', 'السند إلى النبي ﷺ'], ['shuyukh', 'شيوخه'], ['maraji', 'الكتب التي رجع إليها'], ['kutub', 'كتبه']] as const;
const isMode = (s: string) => MODES.some(([m]) => m === s);

/** What to light up for a choice: '' (all), a mode, a chain (c1, c2) or an item. */
function viewOf(d: MapData, sel: string): View {
  const all = [...d.items.values()];
  if (sel === 'sanad' || d.chains.some((c) => c.id === sel)) {
    const use = d.chains.filter((c) => sel === 'sanad' || c.id === sel);
    return { lit: new Set(use.flatMap((c) => c.s)), fan: [], edges: new Set(use.flatMap((c) => c.s.slice(1).map((id, i) => c.s[i] + '>' + id))), focus: 'chain' };
  }
  if (sel === 'shuyukh') return { lit: new Set(['self', 'albani', 'azzam']), fan: [], edges: new Set(['self>albani', 'self>azzam']), focus: 'teachers' };
  if (sel === 'maraji') return { lit: new Set(all.filter((i) => i.kind === 'src').flatMap((i) => [i.id, i.author!])), fan: [], edges: new Set(), focus: 'all' };
  if (sel === 'kutub' || sel === 'self') return { lit: new Set(['self', ...all.filter((i) => i.kind === 'book').map((i) => i.id)]), fan: [], edges: null, focus: 'books', books: true };
  const group = bookGroups.find((g) => 'g:' + g.id === sel);
  if (group) return { lit: new Set(all.filter((i) => i.kind === 'book' && i.color === group.color).map((i) => i.id)), fan: [], edges: null, focus: sel, books: true };
  const it = d.items.get(sel);
  if (!it) return { lit: null, fan: [], edges: null, focus: 'all' };

  const lit = new Set([sel]), edges = new Set<string>(), fan: [string, string][] = [];
  const link = (a: string, b: string) => { if (a === sel || b === sel) { lit.add(a); lit.add(b); edges.add(a + '>' + b); } };
  d.rel.forEach((r) => link(r.a, r.b));
  d.chains.forEach((c) => c.s.slice(1).forEach((id, i) => link(c.s[i], id)));
  if (it.kind === 'book') {
    lit.add('self');
    for (const p of all) if (p.mentions.some(([b]) => b === it.book)) { lit.add(p.id); fan.push([p.id, sel]); }
  } else {
    for (const [b] of it.mentions) { lit.add('b:' + b); fan.push([sel, 'b:' + b]); }
    if (it.author) lit.add(it.author);
    for (const s of all) if (s.author === sel) lit.add(s.id);
  }
  return { lit, fan, edges, focus: sel };
}

const readHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };

export default function MapPage() {
  const [data, setData] = useState<MapData | null>(null);
  const [failed, setFailed] = useState<'' | 'data' | 'gl'>('');
  const [sel, setSel] = useState(readHash);
  const [folded, setFolded] = useState(false);
  const [used, setUsed] = useState(false); // the map was touched: the opening words step aside on a phone
  const [level, setLevel] = useState(-1);
  const [zoom, setZoom] = useState<Evidence | null>(null);
  const [wide, setWide] = useState(() => matchMedia('(min-width: 900px)').matches);
  const host = useRef<HTMLDivElement>(null), names = useRef<HTMLDivElement>(null);
  const scene = useRef<MapScene | null>(null);

  const go: Go = (to) => {
    setFolded(false);
    setSel(to);
    try { if (to !== readHash()) history.pushState(null, '', to ? '#' + encodeURIComponent(to) : location.pathname + location.search); } catch { /* no history here */ }
  };
  const goRef = useRef(go); goRef.current = go;

  useEffect(() => {
    loadMap().then(setData).catch(() => setFailed('data'));
    const pop = () => setSel(readHash());
    const mq = matchMedia('(min-width: 900px)'), on = () => setWide(mq.matches);
    addEventListener('popstate', pop); mq.addEventListener('change', on);
    return () => { removeEventListener('popstate', pop); mq.removeEventListener('change', on); };
  }, []);

  useEffect(() => {
    if (!data || !host.current || !names.current) return;
    try { scene.current = new MapScene(host.current, names.current, data, (id) => { if (id) goRef.current(id); }, () => setUsed(true), setLevel); }
    catch { setFailed('gl'); return; }
    return () => { scene.current?.dispose(); scene.current = null; };
  }, [data]);

  const known = !!data && (isMode(sel) || data.items.has(sel) || data.chains.some((c) => c.id === sel) || bookGroups.some((g) => 'g:' + g.id === sel));
  const sheet = sel === 'kutub' || sel === 'self' || sel.startsWith('g:') ? 0.36 : 0.5; // of the phone's height
  const open = known;
  const view = useMemo(() => (data ? viewOf(data, known ? sel : '') : null), [data, sel, known]);
  useEffect(() => {
    if (view) scene.current?.show(view, wide ? { left: open ? 420 : 0, top: open ? 110 : 24, bottom: 0 } : { left: 0, top: 116, bottom: open ? (folded ? 64 : Math.round(innerHeight * sheet)) + (sheet < 0.5 ? 58 : 0) : 136 });
  }, [view, wide, open, folded, sheet]);

  useEffect(() => { document.querySelector('.m-chips [aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [sel, data]);

  return (
    <main className={'m-page' + (open ? ' has-panel' : '') + (used ? ' is-used' : '')} style={{ '--sheet': open ? (folded ? '64px' : sheet * 100 + 'dvh') : '0px' } as CSSProperties}>
      <div ref={host} className="m-canvas" />
      <div ref={names} className="m-names" aria-hidden="true" />

      <header className="m-top">
        <div className="m-head">
          <a href="./" className="m-round" aria-label="العودة إلى الموقع" title="العودة إلى الموقع">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <h1>خريطة الصلات</h1>
          {data && <Search data={data} go={go} />}
        </div>
        <nav className="m-chips" aria-label="ماذا تعرض الخريطة">
          <button type="button" aria-pressed={!open} onClick={() => go('')}>كل الصلات</button>
          {MODES.map(([m, t]) => <button key={m} type="button" aria-pressed={sel === m || (m === 'kutub' && (sel === 'self' || sel.startsWith('g:')))} onClick={() => go(m)}>{t}</button>)}
        </nav>
      </header>

      {data && !failed && (
        <div className="m-zooms">
          <button type="button" className="m-round" onClick={() => scene.current?.zoom(0.62)} aria-label="تقريب"><Icon name="plus" size={18} /></button>
          <button type="button" className="m-round" onClick={() => scene.current?.zoom(1.6)} aria-label="إبعاد"><Icon name="minus" size={18} /></button>
          <button type="button" className="m-round" onClick={() => scene.current?.home()} aria-label="اعرض الكل" title="اعرض الكل">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
        </div>
      )}
      {data && !failed && !open && (
        <nav className="m-rail" aria-label="طبقات الخريطة">
          {LEVELS.map((n, i) => <button key={n} type="button" aria-current={level === i || undefined} aria-label={n} onClick={() => (i === LEVELS.length - 1 ? go('kutub') : scene.current?.level(i))}><i /><span>{n}</span></button>)}
        </nav>
      )}
      {data && !open && (
        <footer className="m-foot">
          <p>من كتب الشيخ في الأسفل، صعودًا مع العلماء جيلًا بعد جيل. اضغط على أي اسم لترى أين ذُكر، في أي كتاب وأي صفحة.</p>
          <ul>
            <li><i className="k-line" />صلة ثابتة بصورة الصفحة</li>
            <li><i className="k-web" />ذِكر في كتاب</li>
            <li><i className="k-person" />عالم</li>
            <li><i className="k-src" />كتاب رجع إليه</li>
          </ul>
        </footer>
      )}
      {data && open && <Panel key={sel} data={data} sel={sel} go={go} folded={folded && !wide} onFold={() => setFolded((f) => !f)} onZoom={setZoom} />}
      {!data && !failed && <p className="m-wait">نجمع الصلات…</p>}
      {failed && <p className="m-wait" role="alert">{failed === 'data' ? 'لم تُحمَّل بيانات الخريطة. حدّث الصفحة.' : 'هذا المتصفح لا يعرض الرسم ثلاثي الأبعاد. البحث والقوائم في الأعلى تعمل كما هي.'}</p>}
      {zoom && <Zoom ev={zoom} onClose={() => setZoom(null)} />}
      <PageReader />
    </main>
  );
}

function Search({ data, go }: { data: MapData; go: Go }) {
  const [q, setQ] = useState(''), [on, setOn] = useState(false);
  const k = normalizeArabic(q);
  const found: Item[] = k ? [...data.items.values()].filter((i) => i.key.includes(k)).sort((a, b) => Number(b.key.startsWith(k)) - Number(a.key.startsWith(k)) || b.pages - a.pages).slice(0, 12) : [];
  const kind = { nabi: '', self: 'المؤلف', person: 'عالم', src: 'مرجع', book: 'من كتب الشيخ' };
  const take = (id: string) => { setQ(''); setOn(false); (document.activeElement as HTMLElement | null)?.blur(); go(id); };
  return (
    <form className="m-search" role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) take(found[0].id); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOn(false); }}>
      <input type="search" value={q} placeholder="ابحث عن عالم أو كتاب" aria-label="ابحث عن عالم أو كتاب" onFocus={() => setOn(true)} onChange={(e) => { setQ(e.target.value); setOn(true); }} onKeyDown={(e) => { if (e.key === 'Escape') setOn(false); }} />
      {on && k && (
        <ul>
          {found.map((i) => <li key={i.id}><button type="button" onClick={() => take(i.id)}><span>{i.name}</span><small>{kind[i.kind]}</small></button></li>)}
          {!found.length && <li className="m-none">لا يوجد في الخريطة اسم كهذا.</li>}
        </ul>
      )}
    </form>
  );
}
