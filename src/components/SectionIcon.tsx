import type { ReactNode } from 'react';
import { starPoints } from '../lib/geometry';

/** Every section of the site, in page order: the cards at the top of the phone page and the icon beside each title. */
export const siteSections = [
  { id: 'featured', label: 'كتب مختارة' },
  { id: 'paths', label: 'من أين أبدأ؟' },
  { id: 'library', label: 'المكتبة الكاملة' },
  { id: 'benefit', label: 'فائدة' },
  { id: 'fields', label: 'مجالات التأليف' },
  { id: 'publishers', label: 'الناشرون' },
  { id: 'about', label: 'عن الشيخ' },
  { id: 'timeline', label: 'رحلة العمر' },
  { id: 'years', label: 'الكتب في كل سنة' },
  { id: 'style', label: 'منهجه في التأليف' },
  { id: 'tree', label: 'الشيوخ والتلاميذ' },
  { id: 'sources', label: 'المصادر' },
] as const;
export type SectionId = (typeof siteSections)[number]['id'];

const star = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y})`}><polygon points={starPoints(8, r, r * 0.72)} /></g>;
/** A star-shaped hole, as a path for evenodd fills. */
const hole = (x: number, y: number, r: number) =>
  `M${starPoints(8, r, r * 0.6).trim().split(/\s+/).map((p) => { const [a, b] = p.split(',').map(Number); return `${(a + x).toFixed(2)} ${(b + y).toFixed(2)}`; }).join(' L')} Z`;

/** Solid shapes on a 24 × 24 grid. */
const shapes: Record<SectionId | 'map', ReactNode> = {
  // people and books joined by threads, one star at the top
  map: <>{star(12, 4.4, 4.2)}<path d="M11.3 8 H12.7 V12 H11.3 Z M9.6 7.2 L10.7 8.1 L6 14.6 L4.8 13.8 Z M14.4 7.2 L13.3 8.1 L18 14.6 L19.2 13.8 Z M2 14 H7.4 V22 H2 Z M9.3 12 H14.7 V22 H9.3 Z M16.6 14 H22 V22 H16.6 Z" /></>,
  // a bound book with a star on its cover
  featured: <><path fillRule="evenodd" d={`M7 2 H19 V17.5 H7 A2 2 0 0 0 7 20.5 H19 V22 H7 A3.2 3.2 0 0 1 3.8 18.8 V5.2 A3.2 3.2 0 0 1 7 2 Z ${hole(12, 9.7, 4.4)}`} /></>,
  // a lantern, to light the way in
  paths: <path fillRule="evenodd" d="M11.2 1 H12.8 V2.8 C15.2 3.4 16.8 5 17.3 7 H6.7 C7.2 5 8.8 3.4 11.2 2.8 Z M5.8 8 H18.2 L16.6 18 H7.4 Z M12 9.8 C10 12 9.6 13.2 9.6 14.2 A2.4 2.4 0 0 0 14.4 14.2 C14.4 13.2 14 12 12 9.8 Z M7 19 H17 L18 21 H13 V23 H11 V21 H6 Z" />,
  // a pointed arch full of books
  library: <path fillRule="evenodd" d="M12 1 C15 4 21 5.5 21 11 V22.5 H3 V11 C3 5.5 9 4 12 1 Z M6.6 11 V18.6 H9.2 V11 Z M10.4 9 V18.6 H13.4 V9 Z M14.6 11.8 V18.6 H17.4 V11.8 Z" />,
  // rub el hizb
  benefit: <path fillRule="evenodd" d="M12 1.2 L15.2 4.4 H19.6 V8.8 L22.8 12 L19.6 15.2 V19.6 H15.2 L12 22.8 L8.8 19.6 H4.4 V15.2 L1.2 12 L4.4 8.8 V4.4 H8.8 Z M12 8.2 A3.8 3.8 0 1 0 12 15.8 A3.8 3.8 0 1 0 12 8.2 Z" />,
  // a tile of four stars
  fields: <>{star(6.6, 6.6, 5.4)}{star(17.4, 6.6, 5.4)}{star(6.6, 17.4, 5.4)}{star(17.4, 17.4, 5.4)}<path d="M12 9.6 L14.4 12 L12 14.4 L9.6 12 Z" /></>,
  // a manuscript scroll
  publishers: <path fillRule="evenodd" d="M3.6 2 H20.4 A1.9 1.9 0 0 1 20.4 5.8 H19 V18.2 H20.4 A1.9 1.9 0 0 1 20.4 22 H3.6 A1.9 1.9 0 0 1 3.6 18.2 H5 V5.8 H3.6 A1.9 1.9 0 0 1 3.6 2 Z M8 8 V9.6 H16 V8 Z M8 11.2 V12.8 H16 V11.2 Z M8 14.4 V16 H13 V14.4 Z" />,
  // a dome and its minaret
  about: <path fillRule="evenodd" d="M9.3 1.6 H10.7 V4.6 C12.6 6.6 16 7.8 16 11.4 V12.6 H4 V11.4 C4 7.8 7.4 6.6 9.3 4.6 Z M2.6 13.6 H16.8 V22.5 H12.4 V19.4 C12.4 17.8 11 17.2 10 16 C9 17.2 7.6 17.8 7.6 19.4 V22.5 H2.6 Z M19.8 3 L21.4 7 V9.4 H22.2 V11 H21.4 V22.5 H18.2 V11 H17.4 V9.4 H18.2 V7 Z" />,
  // crescent and star
  timeline: <><path d="M14.5 2.2 A10 10 0 1 0 21.8 15.6 A8.2 8.2 0 1 1 14.5 2.2 Z" />{star(17.6, 8.6, 3.8)}</>,
  // books rising year after year
  years: <path d="M2.5 15 H6.5 V20 H2.5 Z M7.7 11.5 H11.7 V20 H7.7 Z M12.9 8 H16.9 V20 H12.9 Z M18.1 5.5 L20.1 2 L22.1 5.5 V20 H18.1 Z M2 21 H22.5 V22.6 H2 Z" />,
  // reed pen and inkwell
  style: <path fillRule="evenodd" d="M20.6 1.2 L22.8 3.2 L13.6 13.4 L10.6 15 L11.6 11.6 Z M3 12.6 H9.4 V14.2 H8.8 V15 C11 15.6 12.4 17 12.4 19 C12.4 21.2 11 22.6 8.8 22.6 H3.6 C1.8 22.6 .8 21.2 .8 19 C.8 17 1.8 15.6 3.6 15 V14.2 H3 Z M14 21 H23 V22.6 H14 Z" />,
  // the tree of knowledge
  tree: <path d="M12 1 C14.4 1 16 2.6 16.2 4.6 C18.8 4.6 20.6 6.4 20.4 8.8 C22 9.8 22.4 12 21.2 13.6 C20 15.4 17.6 15.6 16 14.6 C15.2 15.2 14.2 15.6 13.2 15.6 V19.4 C14.6 19.8 16.4 20.6 17.4 22.6 H6.6 C7.6 20.6 9.4 19.8 10.8 19.4 V15.6 C9.8 15.6 8.8 15.2 8 14.6 C6.4 15.6 4 15.4 2.8 13.6 C1.6 12 2 9.8 3.6 8.8 C3.4 6.4 5.2 4.6 7.8 4.6 C8 2.6 9.6 1 12 1 Z" />,
  // an open book on its stand
  sources: <path d="M11.4 6 C9 3.8 5.4 3.2 1.6 3.6 V13.4 C5.4 13 9 13.6 11.4 15.6 Z M12.6 6 C15 3.8 18.6 3.2 22.4 3.6 V13.4 C18.6 13 15 13.6 12.6 15.6 Z M5 15 L12 18.2 L19 15 L20.2 16.6 L14.4 19.6 L19.4 21.4 L18.4 23 L12 20.6 L5.6 23 L4.6 21.4 L9.6 19.6 L3.8 16.6 Z" />,
};

export default function SectionIcon({ id, className = 'h-7 w-7' }: { id: SectionId | 'map'; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="var(--gold)" aria-hidden="true" className={`shrink-0 ${className}`}>{shapes[id]}</svg>;
}
