/**
 * Every photograph the site serves (Task 9, spec §19: photos of young Rwandans, not mockups).
 * The original sits in assets-src/images/{name}.jpg, re-encoded and stripped of metadata;
 * `node scripts/build-images.mjs` writes public/images/{name}-{w}.{avif,webp}. width and height
 * are the original's, so every <img> reserves its box before it loads (no layout shift).
 *
 * All are placeholders until Lynk's own shoot: the Unsplash License allows commercial use, but
 * it doesn't promise model releases for the people in them (docs/assets.md).
 */
type ImageRecord = {
  width: number;
  height: number;
  widths: readonly number[];
  /** The photo's own Unsplash page. */
  source: string;
  author: string;
  licence: 'Unsplash License';
  status: 'placeholder' | 'final';
};

export const images = {
  // Two friends on a warm evening at Park25, Kigali. Cropped to 4:5 at the lab's framing (R58).
  'hero-park25': {
    width: 1600,
    height: 2000,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/NUP7bq8yMwk',
    author: 'Gylain Omer',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
} as const satisfies Record<string, ImageRecord>;

export type ImageName = keyof typeof images;
