import type { Quote } from '../data/quotes';
import { toEastern } from './arabic';
import { starCrossPath, starPoints, starPolygon } from './geometry';

/** A فائدة as a coloured picture (1080×1350, the tall size for WhatsApp / Facebook / Instagram), drawn in the browser. */
export interface Palette { id: string; label: string; from: string; to: string; text: string; gold: string; soft: string }
export const palettes: Palette[] = [
  { id: 'green', label: 'أخضر', from: '#1E5540', to: '#0B2219', text: '#FBF4DF', gold: '#E3BE68', soft: '#D9CFB2' },
  { id: 'blue', label: 'أزرق', from: '#1F4C7A', to: '#0A1B33', text: '#F8F4E6', gold: '#E8C478', soft: '#C9D3DF' },
  { id: 'wine', label: 'عنابي', from: '#7C2A3B', to: '#2E0C16', text: '#FDF3E4', gold: '#EBC27A', soft: '#E2C9BE' },
  { id: 'teal', label: 'فيروزي', from: '#14727A', to: '#06292F', text: '#F6F6E8', gold: '#F0CB7D', soft: '#C2DBD8' },
  { id: 'sand', label: 'رملي', from: '#FFF9EA', to: '#EBD9B0', text: '#1F3A2E', gold: '#9A6F1C', soft: '#6A5B3A' },
];

const W = 1080, H = 1350;
const NASKH = '"Noto Naskh Arabic", "NaskhFallback", serif';
const RUQAA = '"Aref Ruqaa", "RuqaaFallback", serif';

export const quoteText = (q: Quote) => toEastern(`«${q.text}»\n\nمن كتاب «${q.book.title}»، ص ${q.page}\nمحمد شومان الرملي`);

function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w;
    if (line && c.measureText(next).width > width) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

const polygon = (points: string) => new Path2D('M' + points.trim().split(/\s+/).join('L') + 'Z');

/** The drawing behind the words, in the palette's gold. Kept faint so the passage stays easy to read. */
export interface Backdrop { id: string; label: string; draw: (c: CanvasRenderingContext2D, p: Palette) => void }

const stars = (c: CanvasRenderingContext2D, alpha: number) => {
  c.globalAlpha = alpha; c.lineWidth = 1.6;
  c.stroke(new Path2D(starCrossPath(9, 11, 135, -67, -67, { inner: true, diamonds: true })));
};
/** Light in the middle, over the pattern. */
const glow = (c: CanvasRenderingContext2D, p: Palette) => {
  const g = c.createRadialGradient(W / 2, H * 0.48, 60, W / 2, H * 0.48, 640);
  g.addColorStop(0, p.from); g.addColorStop(0.62, p.from + 'E0'); g.addColorStop(1, p.from + '00');
  c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H);
};
const inFrame = (c: CanvasRenderingContext2D) => { c.beginPath(); c.rect(60, 60, W - 120, H - 120); c.clip(); };

export const backdrops: Backdrop[] = [
  { id: 'stars', label: 'نجوم', draw: (c, p) => { stars(c, 0.28); glow(c, p); } },
  { id: 'rosette', label: 'شمسة', draw: (c, p) => {
    glow(c, p);
    inFrame(c);
    const rosette = (x: number, y: number, R: number, alpha: number) => {
      c.save(); c.translate(x, y); c.globalAlpha = alpha; c.lineWidth = 2;
      for (const [k, part] of [[7, 1], [5, 1], [3, 1], [6, 0.62], [4, 0.36]]) c.stroke(polygon(starPolygon(16, k, R * part)));
      for (const part of [1, 1.05]) { c.beginPath(); c.arc(0, 0, R * part, 0, Math.PI * 2); c.stroke(); }
      c.restore();
    };
    for (const x of [60, W - 60]) for (const y of [60, H - 60]) rosette(x, y, 300, 0.34);
    rosette(W / 2, 660, 420, 0.1);
  } },
  { id: 'arch', label: 'محراب', draw: (c, p) => {
    glow(c, p);
    inFrame(c);
    const arch = (d: number) => `M${100 + d} ${H} V440 C${100 + d} 250 ${330 + d * 0.6} 215 ${W / 2} ${84 + d * 1.3} C${W - 330 - d * 0.6} 215 ${W - 100 - d} 250 ${W - 100 - d} 440 V${H}`;
    // the wall around the arch: tinted and patterned
    c.save();
    const wall = new Path2D(`M0 0H${W}V${H}H0Z ${arch(0)}Z`);
    c.clip(wall, 'evenodd');
    c.globalAlpha = 0.14; c.fillStyle = p.gold; c.fillRect(0, 0, W, H);
    stars(c, 0.42);
    c.restore();
    c.globalAlpha = 0.6; c.lineWidth = 4; c.stroke(new Path2D(arch(0)));
    c.globalAlpha = 0.35; c.lineWidth = 1.6; c.stroke(new Path2D(arch(12)));
  } },
  { id: 'mosque', label: 'مسجد', draw: (c, p) => {
    glow(c, p);
    inFrame(c);
    const base = H - 60;
    const dome = (x: number, y: number, R: number) => // pointed dome standing on y, with its finial
      `M${x - R} ${y} C${x - R * 1.18} ${y - R * 0.75} ${x - R * 0.4} ${y - R * 1.05} ${x} ${y - R * 1.45} C${x + R * 0.4} ${y - R * 1.05} ${x + R * 1.18} ${y - R * 0.75} ${x + R} ${y}Z M${x - 2.5} ${y - R * 1.4}h5v${-R * 0.3}h-5Z`;
    const box = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
    const minaret = (x: number) => box(x - 24, 700, x + 24, base) + box(x - 38, 684, x + 38, 700) + box(x - 17, 600, x + 17, 684) + box(x - 27, 588, x + 27, 600) + dome(x, 588, 22);
    // one path, so shapes that touch do not show darker where they overlap
    c.globalAlpha = 0.17; c.fillStyle = p.gold;
    c.fill(new Path2D(box(180, 1090, W - 180, base) + dome(W / 2, 1050, 190) + box(340, 1050, W - 340, 1090) + dome(262, 1090, 74) + dome(W - 262, 1090, 74) + minaret(132) + minaret(W - 132)));
    // crescent and stars in the sky
    c.globalAlpha = 0.5;
    c.save(); c.translate(205, 190); c.rotate(-0.5);
    c.beginPath(); c.arc(0, 0, 52, 0.62, Math.PI * 2 - 0.62); c.arc(18, 0, 38.8, Math.PI * 2 - 0.9, 0.9, true); c.closePath(); c.fill();
    c.restore();
    for (const [x, y, R] of [[850, 150, 13], [925, 235, 9], [780, 225, 7], [310, 130, 7], [135, 320, 8], [945, 350, 7]]) {
      c.save(); c.translate(x, y); c.fill(polygon(starPoints(8, R, R * 0.5))); c.restore();
    }
  } },
];

export async function drawQuote(q: Quote, p: Palette, b: Backdrop = backdrops[0]): Promise<Blob> {
  // ask for the letters actually used, so the Arabic part of each font is loaded before drawing
  await Promise.all([
    document.fonts.load(`700 50px ${NASKH}`, q.text), document.fonts.load(`700 50px ${RUQAA}`, 'فائدة محمد شومان'),
  ]).catch(() => { /* offline: the phone's own font */ });

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'miter';

  // ground and the chosen drawing
  const bg = c.createLinearGradient(0, 0, W * 0.5, H);
  bg.addColorStop(0, p.from); bg.addColorStop(1, p.to);
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save(); c.strokeStyle = p.gold; b.draw(c, p); c.restore();

  // frame
  c.strokeStyle = p.gold;
  c.lineWidth = 5; c.strokeRect(44, 44, W - 88, H - 88);
  c.lineWidth = 1.5; c.strokeRect(60, 60, W - 120, H - 120);
  const star = (x: number, y: number, R: number, fill: boolean) => {
    c.save(); c.translate(x, y);
    const s = polygon(starPoints(8, R, R * 0.62));
    c.fillStyle = fill ? p.gold : p.to; c.fill(s);
    c.lineWidth = 2.5; c.stroke(s);
    c.restore();
  };
  for (const [x, y] of [[52, 52], [W - 52, 52], [52, H - 52], [W - 52, H - 52]]) { star(x, y, 30, false); star(x, y, 13, true); }

  const rule = (y: number, half: number) => {
    for (const d of [-1, 1]) {
      const g = c.createLinearGradient(W / 2 + d * 34, 0, W / 2 + d * half, 0);
      g.addColorStop(0, p.gold); g.addColorStop(1, p.gold + '00');
      c.strokeStyle = g; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(W / 2 + d * 34, y); c.lineTo(W / 2 + d * half, y); c.stroke();
    }
    c.strokeStyle = p.gold;
    star(W / 2, y, 15, true);
  };

  c.fillStyle = p.gold;
  c.font = `700 92px ${RUQAA}`; c.fillText('فائدة', W / 2, 180);
  rule(272, 300);

  // the book: 52px here looks as large as 62px in the name's font. When one line is too narrow, the page number
  // goes under the title; a title too long even for that is split into two even lines. The rule above moves up.
  const title = toEastern(`من كتاب «${q.book.title}»،`), page = toEastern(`ص ${q.page}`);
  let bookSize = 52, book: string[] = [];
  for (; bookSize > 30; bookSize -= 2) {
    c.font = `700 ${bookSize}px ${NASKH}`;
    const fits = (t: string) => c.measureText(t).width <= 860;
    book = fits(`${title} ${page}`) ? [`${title} ${page}`] : fits(title) ? [title, page] : wrap(c, `${title} ${page}`, 860);
    if (book.length <= 2) break;
  }
  if (book.length === 2 && book[1] !== page) {
    for (let w = 840; w > 400; w -= 20) {
      const even = wrap(c, book.join(' '), w);
      if (even.length > 2) break;
      book = even;
    }
  }
  const bookLh = bookSize * 1.4, up = (book.length - 1) * bookLh;

  // the passage: the biggest size that fits between the two rules
  const top = 320, bottom = 1000 - up, body = toEastern(`«${q.text}»`);
  let size = 72, lines: string[] = [];
  for (; size > 30; size -= 2) {
    c.font = `700 ${size}px ${NASKH}`;
    lines = wrap(c, body, 830);
    if (lines.length * size * 1.72 <= bottom - top) break;
  }
  const lh = size * 1.72, y0 = (top + bottom) / 2 - ((lines.length - 1) * lh) / 2;
  c.fillStyle = p.text;
  lines.forEach((l, i) => c.fillText(l, W / 2, y0 + i * lh));

  rule(1046 - up, 300);
  c.fillStyle = p.soft;
  c.font = `700 ${bookSize}px ${NASKH}`;
  book.forEach((l, i) => c.fillText(l, W / 2, 1120 - up + i * bookLh));
  c.fillStyle = p.gold;
  c.font = `700 50px ${RUQAA}`; c.fillText('محمد شومان الرملي', W / 2, 1216);

  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
