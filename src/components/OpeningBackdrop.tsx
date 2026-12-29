import { Lanterns, Lattice, StarDust } from './Ornaments';

const BASE = 200; // the ground line of the skyline
/** A pointed dome on a drum, with a finial. */
const dome = (x: number, w: number, y: number) => {
  const r = w / 2, h = w * 0.62;
  return `M${x - r} ${BASE} V${y} C${x - r * 1.12} ${y - h * 0.5} ${x - r * 0.45} ${y - h * 0.82} ${x} ${y - h} C${x + r * 0.45} ${y - h * 0.82} ${x + r * 1.12} ${y - h * 0.5} ${x + r} ${y} V${BASE} Z`
    + ` M${x - 1} ${y - h + 2} V${y - h - 12} H${x + 1} V${y - h + 2} Z`;
};
/** A slim minaret: shaft, balcony, upper shaft, cone. */
const minaret = (x: number, top: number) =>
  `M${x - 7} ${BASE} V${top + 46} H${x - 11} V${top + 40} H${x - 5} V${top + 18} L${x} ${top} L${x + 5} ${top + 18} V${top + 40} H${x + 11} V${top + 46} H${x + 7} V${BASE} Z`;
const wall = (x: number, w: number, y: number) => `M${x} ${BASE} V${y} H${x + w} V${BASE} Z`;
/** A row of small pointed windows. */
const windows = (from: number, n: number, gap: number, y: number) =>
  Array.from({ length: n }, (_, i) => { const x = from + i * gap; return `M${x - 5} ${y + 22} V${y + 8} Q${x - 5} ${y + 2} ${x} ${y - 3} Q${x + 5} ${y + 2} ${x + 5} ${y + 8} V${y + 22} Z`; }).join(' ');

const FAR = [wall(0, 1600, 172), dome(150, 90, 160), dome(330, 70, 165), minaret(420, 70), dome(1180, 76, 164), minaret(1090, 76), dome(1390, 100, 158), minaret(1500, 84), minaret(60, 92)].join(' ');
const NEAR = [wall(0, 1600, 186), wall(610, 380, 152), dome(800, 150, 132), dome(672, 62, 154), dome(928, 62, 154), minaret(596, 34), minaret(1004, 34), dome(500, 56, 180), dome(1100, 56, 180), dome(250, 80, 182), dome(1300, 80, 182)].join(' ');
const LIGHTS = windows(690, 11, 22, 162);

/** The opening of the page, behind the search: evening glow, geometric lattice, lanterns, drifting stars and a quiet skyline. */
export default function OpeningBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* everything melts into the page at the bottom, so no edge shows */}
      <div className="absolute inset-0" style={{ maskImage: 'linear-gradient(to bottom, #000 60%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 60%, transparent)' }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 75% at 50% 62%, color-mix(in srgb, var(--gold) 24%, transparent), transparent 75%), linear-gradient(to bottom, color-mix(in srgb, #2C6B55 30%, var(--bg)), var(--bg))' }} />
        <Lattice />
      </div>
      <StarDust count={12} />
      <Lanterns phone />
      <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-28 w-full sm:h-40"
        style={{ maskImage: 'linear-gradient(to bottom, #000 55%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 55%, transparent)' }}>
        <path d={FAR} style={{ fill: 'color-mix(in srgb, var(--accent) 16%, var(--bg))' }} />
        <path d={NEAR} style={{ fill: 'color-mix(in srgb, var(--accent) 30%, var(--bg))' }} />
        <path d={LIGHTS} fill="var(--gold)" opacity="0.75" />
      </svg>
    </div>
  );
}
