import { toEastern } from './arabic';
import * as THREE from 'three';
import { drawStarCross } from './geometry';

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.stroke();
}

/** Arabic text is drawn on a 2D canvas (browser does the shaping) and used as a texture. */
export function makeCoverTexture(title: string, color: string, category: string): THREE.CanvasTexture {
  title = toEastern(title);
  const W = 486, H = 720; // same 0.675 shape as the 3D cover
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, color);
  g.addColorStop(1, shade(color, -0.35));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#C9A24A';
  ctx.lineWidth = 6; ctx.strokeRect(26, 26, W - 52, H - 52);
  ctx.lineWidth = 2; ctx.strokeRect(42, 42, W - 84, H - 84);
  // corner ornaments
  ctx.lineWidth = 2;
  [[42, 42], [W - 42, 42], [42, H - 42], [W - 42, H - 42]].forEach(([x, y]) => star(ctx, x, y, 16));
  star(ctx, W / 2, 140, 46);
  ctx.beginPath(); ctx.arc(W / 2, 140, 22, 0, Math.PI * 2); ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5EFE0';
  let size = title.length > 60 ? 38 : title.length > 30 ? 46 : title.length > 14 ? 58 : 72;
  ctx.font = `700 ${size}px "Aref Ruqaa", serif`;
  let lines = wrap(ctx, title, W - 130);
  while (lines.length > 6 && size > 26) { size -= 4; ctx.font = `700 ${size}px "Aref Ruqaa", serif`; lines = wrap(ctx, title, W - 130); }
  const lh = size * 1.45;
  const startY = 380 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, startY + i * lh));

  ctx.fillStyle = '#C9A24A';
  ctx.font = '400 28px "Aref Ruqaa", serif';
  ctx.fillText('محمد شومان الرملي', W / 2, H - 120);
  ctx.globalAlpha = 0.8;
  ctx.font = '500 22px "Reem Kufi", sans-serif';
  ctx.fillText(category, W / 2, H - 80);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeSpineTexture(title: string, color: string): THREE.CanvasTexture {
  const W = 120, H = 720;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = shade(color, -0.15); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#C9A24A';
  ctx.fillRect(0, 40, W, 6); ctx.fillRect(0, H - 46, W, 6);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 2);
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F5EFE0';
  let size = 40;
  ctx.font = `700 ${size}px "Aref Ruqaa", serif`;
  let t = toEastern(title);
  while (ctx.measureText(t).width > H - 140 && size > 22) { size -= 2; ctx.font = `700 ${size}px "Aref Ruqaa", serif`; }
  if (ctx.measureText(t).width > H - 140) { while (ctx.measureText(t + '…').width > H - 140) t = t.slice(0, -1); t += '…'; }
  ctx.fillText(t, 0, 0);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = f(n >> 16), gg = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1)}`;
}

/** Repeating 8-point-star lattice (mashrabiya feel) for the shelf back panel. */
export function makePatternTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#16251E'; ctx.fillRect(0, 0, S, S);
  // one exact star-and-cross tile: tips touch the tile edges, so the texture repeats seamlessly
  ctx.strokeStyle = 'rgba(201,162,74,0.55)'; ctx.lineWidth = 3; ctx.lineJoin = 'miter';
  drawStarCross(ctx, 1, 1, S);
  ctx.save(); ctx.translate(S / 2, S / 2); ctx.scale(0.42, 0.42); ctx.translate(-S / 2, -S / 2);
  ctx.lineWidth = 3 / 0.42; drawStarCross(ctx, 1, 1, S); ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 3.7);
  tex.anisotropy = 8;
  return tex;
}
