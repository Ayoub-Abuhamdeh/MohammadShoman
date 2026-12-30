import { useEffect, useMemo, useRef, useState } from 'react';
import PageReader from '../components/PageReader';
import { loadMap, type Evidence, type Item, type MapData } from './data';
import { MapScene, type View } from './scene';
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
  if (sel === 'kutub' || sel === 'self') return { lit: new Set(['self', 'albani', 'azzam', ...all.filter((i) => i.kind === 'book').map((i) => i.id)]), fan: [], edges: new Set(['self>albani', 'self>azzam']), focus: 'self' };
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
    try { scene.current = new MapScene(host.current, names.current, data, (id) => { if (id) goRef.current(id); }); }
    catch { setFailed('gl'); return; }
    return () => { scene.current?.dispose(); scene.current = null; };
  }, [data]);

  const known = !!data && (isMode(sel) || data.items.has(sel) || data.chains.some((c) => c.id === sel));
  const open = known;
  const view = useMemo(() => (data ? viewOf(data, known ? sel : '') : null), [data, sel, known]);
  useEffect(() => {
    if (view) scene.current?.show(view, wide ? { left: open ? 420 : 0, top: open ? 110 : 24, bottom: 0 } : { left: 0, top: 116, bottom: open ? (folded ? 64 : Math.round(innerHeight * 0.5)) : 136 });
  }, [view, wide, open, folded]);

  return (
    <main className={'m-page' + (open ? ' has-panel' : '')}>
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
          {MODES.map(([m, t]) => <button key={m} type="button" aria-pressed={sel === m} onClick={() => go(m)}>{t}</button>)}
        </nav>
      </header>

      {data && !open && (
        <footer className="m-foot">
          <p>من كتب الشيخ في الأسفل، صعوداً مع العلماء جيلاً بعد جيل. اضغط على أي اسم لترى أين ذُكر، في أي كتاب وأي صفحة.</p>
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
