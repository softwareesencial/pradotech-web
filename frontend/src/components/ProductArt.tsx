import { mediaUrl } from '../api';

interface ProductArtProps {
  /** File name of the photo to show; when missing the single placeholder icon is used */
  image: string | null;
  alt: string;
  className: string;
}

/** The one icon used for every product that has no image. */
function PlaceholderIcon() {
  return (
    <svg viewBox="0 0 160 120" role="img" aria-label="Sin imagen">
      <rect x="30" y="20" width="100" height="80" rx="10" fill="none" stroke="var(--ink-2)" strokeWidth="5" />
      <circle cx="58" cy="46" r="8" fill="var(--ink-2)" />
      <path d="M36 92l30-32 20 20 14-14 24 26z" fill="var(--ink-2)" opacity=".75" />
    </svg>
  );
}

/** Product photo, or the placeholder icon when there is none. */
export function ProductArt({ image, alt, className }: ProductArtProps) {
  return (
    <div className={className}>
      {image ? <img src={mediaUrl(image)} alt={alt} loading="lazy" className="photo" /> : <PlaceholderIcon />}
    </div>
  );
}
