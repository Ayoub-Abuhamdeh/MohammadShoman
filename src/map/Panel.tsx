import Icon from '../components/Icon';
import { useEffect, useRef, useState } from 'react';
import { openPage } from '../lib/pageLink';
import { bookGroups, LAYERS, type Evidence, type Item, type MapData, type Mention } from './data';

export type Go = (to: string) => void;
/** Preview copies have no PDFs beside them, so a page number opens the Drive file instead. */
const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

/** ٣ صفحات، ١١ صفحة … */
const count = (n: number, [one, two, few, many]: [string, string, string, string]) =>
  n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : n % 100 > 10 ? many : one}`;
const pagesOf = (n: number) => count(n, ['صفحة', 'صفحتين', 'صفحات', 'صفحة']);
const booksOf = (n: number) => count(n, ['كتاب', 'كتابين', 'كتب', 'كتابًا']);

interface Props { data: MapData; sel: string; go: Go; folded: boolean; onFold: () => void; onZoom: (e: Evidence) => void }

export default function Panel(props: Props) {
  const { data, sel, go, folded, onFold } = props;
  const item = data.items.get(sel);
  const group = bookGroups.find((g) => 'g:' + g.id === sel);
  const swipe = useRef<{ y: number; done: boolean } | null>(null);
  const title = group ? group.label : sel === 'sanad' || data.chains.some((c) => c.id === sel) ? 'السند إلى النبي ﷺ' : sel === 'shuyukh' ? 'شيوخه' : sel === 'maraji' ? 'الكتب التي رجع إليها' : sel === 'kutub' || sel === 'self' ? 'كتبه' : item!.name;
  return (
    <aside className={'m-panel' + (folded ? ' is-folded' : '')} aria-label={title}>
      <div className="m-bar"
        onPointerDown={(e) => { swipe.current = { y: e.clientY, done: false }; }}
        onPointerMove={(e) => { const s = swipe.current, d = s ? e.clientY - s.y : 0; if (s && !s.done && (folded ? d < -24 : d > 24)) { s.done = true; onFold(); } }}>
        <button type="button" className="m-fold" onClick={() => { if (!swipe.current?.done) onFold(); }} aria-expanded={!folded} aria-label={folded ? 'افتح التفاصيل' : 'اطوِ التفاصيل'}><i /></button>
        <h2>{saw(title)}</h2>
        <button type="button" className="m-round" onClick={() => go('')} aria-label="إغلاق"><Icon name="close" /></button>
      </div>
      <div className="m-body" hidden={folded}><Body {...props} item={item} /></div>
    </aside>
  );
}

function Body({ data, sel, go, onZoom, item }: Props & { item?: Item }) {
  if (sel === 'sanad' || data.chains.some((c) => c.id === sel)) return <Chains {...{ data, sel, go, onZoom }} />;
  if (sel === 'shuyukh') return (
    <>
      <p className="m-lead">شيخان ذكر المؤلف في كتبه أنه أخذ عنهما بنفسه.</p>
      {data.rel.filter((r) => r.a === 'self').map((r) => (
        <section key={r.b}>
          <h3><button type="button" className="m-link" onClick={() => go(r.b)}>{data.items.get(r.b)!.name}</button></h3>
          <p className="m-sub">{r.t}</p>
          {r.e.map((e) => <Proof key={e} ev={data.ev[e]} onZoom={onZoom} />)}
        </section>
      ))}
    </>
  );
  if (sel === 'maraji') return (
    <>
      <p className="m-lead">مراجع ذكرها الشيخ بأسمائها في كتبه، والرقم عدد كتبه التي وردت فيها.</p>
      <Names list={[...data.items.values()].filter((i) => i.kind === 'src').sort((a, b) => b.mentions.length - a.mentions.length)} go={go} note={(i) => data.items.get(i.author!)!.name} num={(i) => i.mentions.length} />
      <Machine />
    </>
  );
  const group = bookGroups.find((g) => 'g:' + g.id === sel);
  if (group) return (
    <>
      <Names list={[...data.items.values()].filter((i) => i.kind === 'book' && i.color === group.color)} go={go} />
      <button type="button" className="m-wide" onClick={() => go('kutub')}>كل كتبه</button>
    </>
  );
  if (sel === 'kutub' || sel === 'self') return (
    <>
      <p className="m-lead">{booksOf(data.books.length)} قُرئت صفحاتها لهذه الخريطة. اختر كتابًا لترى مَن ذُكر فيه.</p>
      {bookGroups.map((g) => {
        const list = [...data.items.values()].filter((i) => i.kind === 'book' && i.color === g.color);
        return list.length > 0 && <section key={g.id}><h3><button type="button" className="m-link" onClick={() => go('g:' + g.id)}><i className="m-dot" style={{ background: g.color }} />{g.label}</button></h3><Names list={list} go={go} first={6} /></section>;
      })}
    </>
  );
  if (item!.kind === 'book') return <OneBook {...{ data, go }} item={item!} />;
  return <Mentioned {...{ data, go, onZoom }} item={item!} />;
}

const FWD: Record<string, string> = { 'شيخه': 'شيخه', 'سأله': 'سأل', 'سمع منه': 'سمع من', 'روى عنه': 'روى عن', 'حدّثه': 'حدّثه', 'روى عن النبي ﷺ': 'رواية عن' };
const BACK: Record<string, string> = { 'شيخه': 'من تلاميذه', 'سأله': 'سأله', 'سمع منه': 'سمع منه', 'روى عنه': 'روى عنه', 'حدّثه': 'حدّث', 'روى عن النبي ﷺ': 'رواية' };

/** A person, or a book the sheikh drew on. */
function Mentioned({ data, item, go, onZoom }: Pick<Props, 'data' | 'go' | 'onZoom'> & { item: Item }) {
  const rel = data.rel.filter((r) => r.a === item.id || r.b === item.id);
  const chains = data.chains.filter((c) => c.s.includes(item.id));
  const own = [...data.items.values()].filter((i) => i.author === item.id).sort((a, b) => b.mentions.length - a.mentions.length);
  const by = item.author ? data.items.get(item.author)! : null;
  return (
    <>
      {item.kind === 'person' && <p className="m-sub">{item.layer === 1 ? 'من الصحابة رضي الله عنهم' : item.layer === 2 ? 'من التابعين' : <>{LAYERS[item.layer]}{item.death ? `، ت ${item.death}هـ` : ''}</>}</p>}
      {by && <p className="m-sub">تأليف: <button type="button" className="m-link" onClick={() => go(by.id)}>{by.name}</button></p>}
      {item.kind === 'nabi' && <p className="m-lead">أحاديث في كتب الشيخ رواها الصحابة عن النبي ﷺ، لكل صحابي موضع بصفحته.</p>}
      {item.mentions.length > 0 && <p className="m-lead">ذُكر في <b>{booksOf(item.mentions.length)}</b> للشيخ، في <b>{pagesOf(item.pages)}</b> على الأقل.</p>}
      {item.chainOnly && <p className="m-lead">ورد هنا لأنه من رجال السند المطبوع في كتاب الشيخ، ولم تُعدّ مواضعه الأخرى.</p>}

      {chains.map((c) => <button key={c.id} type="button" className="m-wide" onClick={() => go(c.id)}>{item.kind === 'nabi' ? c.n : 'في السند إلى النبي ﷺ: ' + c.n}</button>)}

      {rel.length > 0 && (
        <section>
          <h3>صلات ثابتة</h3>
          {rel.map((r) => {
            const mine = r.a === item.id, other = data.items.get(mine ? r.b : r.a)!;
            return (
              <div key={r.a + r.b} className="m-rel">
                <p>{r.a === 'self' ? 'شيخ المؤلف' : (mine ? FWD : BACK)[r.t]}: <button type="button" className="m-link" onClick={() => go(other.id)}>{other.name}</button></p>
                {r.e.map((e) => <Proof key={e} ev={data.ev[e]} onZoom={onZoom} />)}
              </div>
            );
          })}
        </section>
      )}
      {own.length > 0 && <section><h3>من كتبه التي رجع إليها الشيخ</h3><Names list={own} go={go} first={6} num={(i) => i.mentions.length} /></section>}
      {item.mentions.length > 0 && <section><h3>أين ذُكر</h3><Where data={data} list={item.mentions} go={go} /><Machine /></section>}
    </>
  );
}

function OneBook({ data, item, go }: Pick<Props, 'data' | 'go'> & { item: Item }) {
  const b = item.book!, book = data.books[b];
  const inIt = (kind: 'person' | 'src') => [...data.items.values()].flatMap((i) => {
    const m = i.kind === kind ? i.mentions.find(([x]) => x === b) : undefined;
    return m ? [{ i, m }] : [];
  }).sort((x, y) => y.m[1].length - x.m[1].length);
  const people = inIt('person'), src = inIt('src');
  return (
    <>
      <p className="m-sub"><i className="m-dot" style={{ background: item.color }} />{bookGroups.find((g) => g.color === item.color)!.label}، {pagesOf(book.pages)}</p>
      {book.driveUrl && <a className="m-wide" href={book.driveUrl} target="_blank" rel="noopener noreferrer">افتح الكتاب</a>}
      {people.length > 0 && <section><h3>مَن ذُكر فيه من العلماء</h3><Rows rows={people.map(({ i, m }) => ({ id: i.id, name: i.name, book: b, pages: m[1] }))} data={data} go={go} /></section>}
      {src.length > 0 && <section><h3>كتب رجع إليها فيه</h3><Rows rows={src.map(({ i, m }) => ({ id: i.id, name: i.name, book: b, pages: m[1] }))} data={data} go={go} /></section>}
      {!people.length && !src.length && <p className="m-lead">لم نجد في هذا الكتاب اسمًا من أسماء الخريطة.</p>}
      <Machine />
    </>
  );
}

function Chains({ data, sel, go, onZoom }: Pick<Props, 'data' | 'sel' | 'go' | 'onZoom'>) {
  return (
    <>
      <p className="m-lead">حديثان في كتب الشيخ بإسنادهما كاملًا: من الإمام الذهبي، رجلًا عن رجل، إلى النبي ﷺ.</p>
      <p className="m-note">السند للإمام الذهبي كما هو مطبوع في كتاب الشيخ، وليس إجازة خاصة بالشيخ.</p>
      {data.chains.filter((c) => sel === 'sanad' || c.id === sel).map((c) => (
        <section key={c.id}>
          <h3>{c.n}</h3>
          <p className="m-sub">{c.g}</p>
          <ol className="m-chain">
            {[...c.s].reverse().map((id) => <li key={id}><button type="button" onClick={() => go(id)}>{saw(data.items.get(id)!.name)}</button></li>)}
          </ol>
          {c.ev.map((e) => <Proof key={e} ev={data.ev[e]} onZoom={onZoom} />)}
        </section>
      ))}
      {sel !== 'sanad' && <button type="button" className="m-wide" onClick={() => go('sanad')}>اعرض السندين معًا</button>}
    </>
  );
}

// ---------- small parts ----------

/** The display font draws ﷺ as a square block, so that sign keeps the reading font. */
const saw = (t: string) => t.split('ﷺ').flatMap((x, i) => (i ? [<span key={i} className="m-saw">ﷺ</span>, x] : [x]));

const Machine = () => <p className="m-note">عُدّت المواضع بالقراءة الآلية لصفحات الكتب، فقد يفوتها موضع. الأرقام بترتيب صفحات الملف، وقد تختلف قليلًا عن المطبوع.</p>;

function Proof({ ev, onZoom }: { ev: Evidence; onZoom: (e: Evidence) => void }) {
  return (
    <button type="button" className="m-proof" onClick={() => onZoom(ev)}>
      <img src={`map/ev/${ev.id}.webp`} alt="" loading="lazy" />
      <span><q>{ev.q}</q><small>{ev.t}، ص {ev.pp}</small><em>اعرض صورة الصفحة</em></span>
    </button>
  );
}

function Names({ list, go, note, num, first = 200 }: { list: Item[]; go: Go; note?: (i: Item) => string; num?: (i: Item) => number; first?: number }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="m-list">
        {(all ? list : list.slice(0, first)).map((i) => (
          <li key={i.id}><button type="button" onClick={() => go(i.id)}><span>{i.name}{note && <small>{note(i)}</small>}</span>{num && <b>{num(i)}</b>}</button></li>
        ))}
      </ul>
      {!all && list.length > first && <button type="button" className="m-more" onClick={() => setAll(true)}>اعرض الباقي ({list.length - first})</button>}
    </>
  );
}

const Where = ({ data, list, go }: { data: MapData; list: Mention[]; go: Go }) =>
  <Rows data={data} go={go} rows={list.map(([b, pages]) => ({ id: 'b:' + b, name: data.books[b].title, book: b, pages }))} />;

function Rows({ data, rows, go }: { data: MapData; rows: { id: string; name: string; book: number; pages: number[] }[]; go: Go }) {
  const [n, setN] = useState(10);
  return (
    <>
      <ul className="m-rows">{rows.slice(0, n).map((r) => <Row key={r.id} data={data} go={go} {...r} />)}</ul>
      {rows.length > n && <button type="button" className="m-more" onClick={() => setN(n + 30)}>اعرض المزيد ({rows.length - n})</button>}
    </>
  );
}
function Row({ data, id, name, book, pages, go }: { data: MapData; id: string; name: string; book: number; pages: number[]; go: Go }) {
  const [all, setAll] = useState(false);
  const b = data.books[book];
  const shown = all || pages.length <= 9 ? pages : pages.slice(0, 8);
  return (
    <li>
      <p><button type="button" className="m-link" onClick={() => go(id)}>{name}</button><small>{pages.length === 2 ? 'صفحتان' : pagesOf(pages.length)}</small></p>
      <div className="m-pages">
        {shown.map((p) => PREVIEW || !b.driveUrl
          ? <a key={p} href={b.driveUrl} target="_blank" rel="noopener noreferrer" aria-label={`${b.title}، صفحة ${p}`}>{p}</a>
          : <button key={p} type="button" aria-label={`افتح ${b.title}، صفحة ${p}`} onClick={() => openPage({ title: b.title, driveUrl: b.driveUrl!, page: p })}>{p}</button>)}
        {shown.length < pages.length && <button type="button" className="is-more" onClick={() => setAll(true)}>+{pages.length - shown.length}</button>}
      </div>
    </li>
  );
}

/** The page image, large. */
export function Zoom({ ev, onClose }: { ev: Evidence; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="m-zoom" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} aria-label={`${ev.t}، صفحة ${ev.pp}`}>
      <div className="m-bar">
        <p><b>{ev.t}</b><small>الصفحة المطبوعة {ev.pp}{ev.p !== ev.pp ? `، وهي ${ev.p} في الملف` : ''}</small></p>
        <button type="button" className="m-round" onClick={() => ref.current?.close()} aria-label="إغلاق"><Icon name="close" /></button>
      </div>
      <div className="m-zoom-in"><img src={`map/ev/${ev.id}.webp`} alt={ev.q} /></div>
    </dialog>
  );
}
