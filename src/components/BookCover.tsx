import { useCallback, useState } from 'react';
import { starPoints } from './Ornaments';
import { starCrossPath } from '../lib/geometry';

const COVER_LATTICE = starCrossPath(8, 11, 37.5, 0, -6.25);

/**
 * Book cover "image". The source file has no cover scans, so covers are drawn:
 * category colour, gold frame, corner stars, medallion, title in calligraphy.
 * When `image` is given (the real cover, saved in public/covers), it is shown instead; if it fails, the drawn cover comes back.
 */
export default function BookCover({ title, color, category, image, size = 'md', className = '' }: {
  title: string; color: string; category?: string; image?: string; size?: 'sm' | 'md' | 'lg'; className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [cached, setCached] = useState(false); // already in cache: show at once, no fade
  // an image already in the browser cache is complete before React attaches onLoad
  const imgRef = useCallback((el: HTMLImageElement | null) => { if (el?.complete && el.naturalWidth > 0) { setLoaded(true); setCached(true); } }, []);
  const titleSize = size === 'lg' ? (title.length > 40 ? 'text-xl' : 'text-3xl') : size === 'sm' ? (title.length > 45 ? 'text-[13px]' : 'text-[15px]') : (title.length > 45 ? 'text-sm' : 'text-lg');

  if (image && !broken) {
    return (
      <div className={`relative aspect-[3/4] overflow-hidden rounded-e-md rounded-s-sm shadow-lg ${className}`}
        style={{ background: `linear-gradient(150deg, color-mix(in srgb, ${color} 70%, #0b120e), color-mix(in srgb, ${color} 35%, #0b120e))` }}>
        {/* placeholder while the cover loads: soft gold sweep and a small star */}
        {!loaded && (
          <div className="cover-shimmer absolute inset-0 grid place-items-center" aria-hidden="true">
            <svg viewBox="-12 -12 24 24" className="h-8 w-8 opacity-40" fill="none" stroke="#C9A24A" strokeWidth="1"><polygon points={starPoints(8, 10, 5)} /></svg>
          </div>
        )}
        <img ref={imgRef} src={image} alt={`غلاف كتاب ${title}`} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)} onError={() => setBroken(true)}
          className={`relative h-full w-full object-cover ${cached ? '' : 'transition-opacity duration-500'} ${loaded ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    );
  }

  return (
    <div role="img" aria-label={`غلاف كتاب ${title}`}
      className={`relative isolate aspect-[3/4] overflow-hidden rounded-e-md rounded-s-sm text-ivory shadow-lg ${className}`}
      style={{ background: `linear-gradient(150deg, ${color} 0%, color-mix(in srgb, ${color} 55%, #0b120e) 100%)` }}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full" aria-hidden="true" fill="none" stroke="#C9A24A">
        <path d={COVER_LATTICE} strokeWidth="0.5" opacity="0.16" />
        <rect x="12" y="12" width="276" height="376" strokeWidth="3" />
        <rect x="22" y="22" width="256" height="356" strokeWidth="1" />
        {[[22, 22], [278, 22], [22, 378], [278, 378]].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><polygon points={starPoints(8, 10, 5)} fill="#C9A24A" stroke="none" /></g>
        ))}
        <g transform="translate(150 78)" strokeWidth="1.2">
          <circle r="30" />
          <polygon points={starPoints(8, 26, 14)} />
          <polygon points={starPoints(8, 11, 5)} fill="#C9A24A" stroke="none" />
        </g>
        <path d="M60 330 L240 330 M100 338 L200 338" strokeWidth="0.8" />
      </svg>
      {/* spine shadow on the right (Arabic binding) */}
      <span className="absolute inset-y-0 end-0 w-2 bg-gradient-to-l from-black/40 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-[12%] top-[30%] bottom-[22%] flex items-center justify-center text-center">
        <span className={`font-callig font-bold leading-snug drop-shadow ${titleSize}`}>{title}</span>
      </div>
      <div className="absolute inset-x-0 bottom-[6%] text-center leading-5">
        <span className="block font-callig text-[11px] text-gold-light sm:text-xs">محمد شومان الرملي</span>
        {category && size !== 'sm' && <span className="block text-[10px] opacity-75">{category}</span>}
      </div>
    </div>
  );
}
