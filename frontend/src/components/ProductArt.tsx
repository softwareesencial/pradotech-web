import type { CSSProperties } from 'react';

/** Illustrations used when a product has no image. Categories are dynamic, so they rotate by index. */
const ART = [
  <svg key="printer" viewBox="0 0 160 120" aria-hidden="true">
    <rect x="40" y="16" width="80" height="30" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeOpacity=".2" />
    <rect x="26" y="42" width="108" height="48" rx="10" fill="var(--pc)" />
    <rect x="38" y="82" width="84" height="22" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeOpacity=".2" />
    <circle cx="116" cy="58" r="4" fill="var(--surface)" />
    <rect x="40" y="64" width="46" height="4" rx="2" fill="var(--surface)" opacity=".7" />
  </svg>,
  <svg key="ink" viewBox="0 0 160 120" aria-hidden="true">
    <rect x="62" y="10" width="36" height="16" rx="3" fill="var(--ink)" />
    <path d="M50 34h60v58q0 12-12 12H62q-12 0-12-12z" fill="var(--pc)" />
    <rect x="58" y="56" width="44" height="30" rx="4" fill="var(--surface)" opacity=".92" />
    <rect x="66" y="65" width="28" height="4" rx="2" fill="var(--pc)" />
    <rect x="66" y="74" width="18" height="4" rx="2" fill="var(--pc)" opacity=".6" />
  </svg>,
  <svg key="part" viewBox="0 0 160 120" aria-hidden="true">
    <circle cx="80" cy="60" r="38" fill="none" stroke="var(--pc)" strokeWidth="16" strokeDasharray="9 8" />
    <circle cx="80" cy="60" r="26" fill="var(--pc)" />
    <circle cx="80" cy="60" r="10" fill="var(--surface)" />
  </svg>,
  <svg key="gadget" viewBox="0 0 160 120" aria-hidden="true">
    <rect x="20" y="48" width="24" height="24" rx="3" fill="var(--pc)" opacity=".5" />
    <rect x="44" y="34" width="84" height="52" rx="8" fill="var(--pc)" />
    <rect x="60" y="48" width="48" height="24" rx="4" fill="var(--surface)" />
    <rect x="66" y="54" width="36" height="12" rx="2" fill="var(--pc)" opacity=".5" />
  </svg>,
];

interface ProductArtProps {
  imageUrl: string | null;
  alt: string;
  accent: string;
  artIndex: number;
  className: string;
}

/** Product photo, or a colour tile with an illustration when there is none. */
export function ProductArt({ imageUrl, alt, accent, artIndex, className }: ProductArtProps) {
  return (
    <div className={className} style={{ '--pc': accent } as CSSProperties}>
      {imageUrl ? (
        <img src={imageUrl} alt={alt} loading="lazy" className="photo" />
      ) : (
        ART[artIndex % ART.length]
      )}
    </div>
  );
}
