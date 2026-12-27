import type { Quote } from '../data/quotes';
import { starCrossPath, starPoints } from './geometry';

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

export const quoteText = (q: Quote) => `«${q.text}»\n\nمن كتاب «${q.book.title}»، ص ${q.page}\nالشيخ محمد شومان الرملي`;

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

export async function drawQuote(q: Quote, p: Palette): Promise<Blob> {
  // ask for the letters actually used, so the Arabic part of each font is loaded before drawing
  await Promise.all([
    document.fonts.load(`700 50px ${NASKH}`, q.text), document.fonts.load(`700 50px ${RUQAA}`, 'فائدة محمد شومان'),
  ]).catch(() => { /* offline: the phone's own font */ });

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'miter';

  // ground, faint girih pattern, light in the middle
  const bg = c.createLinearGradient(0, 0, W * 0.5, H);
  bg.addColorStop(0, p.from); bg.addColorStop(1, p.to);
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save();
  c.globalAlpha = 0.16; c.strokeStyle = p.gold; c.lineWidth = 1.6;
  c.stroke(new Path2D(starCrossPath(9, 11, 135, -67, -67, { inner: true, diamonds: true })));
  c.restore();
  const glow = c.createRadialGradient(W / 2, H * 0.48, 60, W / 2, H * 0.48, 640);
  glow.addColorStop(0, p.from); glow.addColorStop(0.62, p.from + 'E0'); glow.addColorStop(1, p.from + '00');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);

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

  // the passage: the biggest size that fits between the two rules
  const top = 320, bottom = 1000, body = `«${q.text}»`;
  let size = 72, lines: string[] = [];
  for (; size > 30; size -= 2) {
    c.font = `700 ${size}px ${NASKH}`;
    lines = wrap(c, body, 830);
    if (lines.length * size * 1.72 <= bottom - top) break;
  }
  const lh = size * 1.72, y0 = (top + bottom) / 2 - ((lines.length - 1) * lh) / 2;
  c.fillStyle = p.text;
  lines.forEach((l, i) => c.fillText(l, W / 2, y0 + i * lh));

  rule(1046, 300);
  c.fillStyle = p.soft;
  let small = 36;
  const from = `من كتاب «${q.book.title}»، ص ${q.page}`;
  for (; small > 22; small -= 1) { c.font = `700 ${small}px ${NASKH}`; if (c.measureText(from).width <= 860) break; }
  c.fillText(from, W / 2, 1112);
  c.fillStyle = p.gold;
  c.font = `700 62px ${RUQAA}`; c.fillText('الشيخ محمد شومان الرملي', W / 2, 1208);

  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
