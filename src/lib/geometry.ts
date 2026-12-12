/**
 * Exact Islamic geometry helpers.
 * Everything is computed, so lines meet where they should instead of overlapping by eye.
 */

/** Points of an n-point star with outer radius R and inner radius r. */
export function starPoints(n: number, R: number, r: number, rot = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (180 / n) * i) * Math.PI) / 180;
    const rr = i % 2 === 0 ? R : r;
    pts.push(`${(Math.cos(a) * rr).toFixed(3)},${(Math.sin(a) * rr).toFixed(3)}`);
  }
  return pts.join(' ');
}

/** Inner radius of the regular star polygon {n/k}: edges are straight lines through every k-th vertex. */
export const innerRadius = (n: number, k: number, R: number) => (R * Math.cos((Math.PI * k) / n)) / Math.cos((Math.PI * (k - 1)) / n);

/** Regular star polygon {n/k} points. */
export const starPolygon = (n: number, k: number, R: number, rot = -90) => starPoints(n, R, innerRadius(n, k, R), rot);

// Star-and-cross tiling (unit tile). The 8-point star's tips sit exactly on the tile edge midpoints
// and its diagonal tips/inner corners come from the two overlapping squares, so neighbouring stars
// meet tip-to-tip and the gaps form exact crosses.
const h = Math.SQRT1_2 / 2; // 0.353553
const A = 0.5 - h, B = 0.5 + h, C = h, D = 1 - h;
const UNIT_STAR: [number, number][] = [
  [0.5, 0], [D, A], [B, A], [B, C], [1, 0.5], [B, D], [B, B], [D, B],
  [0.5, 1], [C, B], [A, B], [A, D], [0, 0.5], [A, C], [A, A], [C, A],
];

const f = (n: number) => n.toFixed(2);

/**
 * One SVG path for a cols×rows star-and-cross field of tile size s, starting at (x0, y0).
 * Drawn as explicit geometry (no <pattern>), so tile edges never clip the strokes.
 * Options add an inner star in each star and a small diamond at each cross centre.
 */
export function starCrossPath(cols: number, rows: number, s: number, x0 = 0, y0 = 0, opts: { inner?: boolean; diamonds?: boolean } = {}): string {
  const parts: string[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const ox = x0 + i * s, oy = y0 + j * s;
      parts.push('M' + UNIT_STAR.map(([x, y]) => `${f(ox + x * s)} ${f(oy + y * s)}`).join('L') + 'Z');
      if (opts.inner) {
        const k = 0.42, cx = ox + s / 2, cy = oy + s / 2;
        parts.push('M' + UNIT_STAR.map(([x, y]) => `${f(cx + (x - 0.5) * s * k)} ${f(cy + (y - 0.5) * s * k)}`).join('L') + 'Z');
      }
    }
  }
  if (opts.diamonds) {
    const d = s * 0.075;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const cx = x0 + i * s, cy = y0 + j * s;
      parts.push(`M${f(cx)} ${f(cy - d)}L${f(cx + d)} ${f(cy)}L${f(cx)} ${f(cy + d)}L${f(cx - d)} ${f(cy)}Z`);
    }
  }
  return parts.join('');
}

/** Same unit star for canvas drawing. */
export function drawStarCross(ctx: CanvasRenderingContext2D, cols: number, rows: number, s: number) {
  ctx.beginPath();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    UNIT_STAR.forEach(([x, y], n) => (n ? ctx.lineTo : ctx.moveTo).call(ctx, i * s + x * s, j * s + y * s));
    ctx.closePath();
  }
  ctx.stroke();
}
