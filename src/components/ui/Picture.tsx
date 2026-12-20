import { withBase } from '@/lib/base-path';
import { images, type ImageName } from '@/content/images';

/**
 * A photograph from the manifest: AVIF first, then WebP, at every width the pipeline made. The
 * <img> carries the original's width and height, so its box is reserved before it loads; style
 * it to fill its frame (object-cover). `priority` is for a photo in the first screen. Under a mouse
 * the photo zooms a touch inside its frame (R93, globals.css); `zoom={false}` keeps it still.
 */
export function Picture({
  name,
  alt,
  sizes,
  priority = false,
  zoom = true,
  className = '',
}: {
  name: ImageName;
  alt: string;
  sizes: string;
  priority?: boolean;
  zoom?: boolean;
  className?: string;
}) {
  const img = images[name];
  const set = (ext: string) =>
    img.widths.map((w) => `${withBase(`/images/${name}-${w}.${ext}`)} ${w}w`).join(', ');
  const fallback = img.widths[Math.min(1, img.widths.length - 1)];
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={withBase(`/images/${name}-${fallback}.webp`)}
        alt={alt}
        width={img.width}
        height={img.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        data-zoom={zoom ? '' : undefined}
        className={className}
      />
    </picture>
  );
}
