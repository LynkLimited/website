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
  // The hero's three moments, in the lead's order (R74). None is in Kigali, so no caption names
  // a place: each says what the moment is.
  // Three friends laughing together outdoors (National Mall, Washington, DC). Trees cropped off.
  'hero-circle': {
    width: 1600,
    height: 1487,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/KfoNVMCFb5M',
    author: 'Andra C Taylor Jr',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // A man on a bench, looking at his phone. Cropped above the knees.
  'hero-invest': {
    width: 1200,
    height: 1650,
    widths: [480, 960],
    source: 'https://unsplash.com/photos/P4yr0fvEfsc',
    author: 'Divaris Shirichena',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // An outdoor concert at night. Cropped below the stage truss, which carries a Coca-Cola sign
  // and a university's seal: no third-party mark is in the file.
  'hero-events': {
    width: 1400,
    height: 880,
    widths: [480, 960],
    source: 'https://unsplash.com/photos/femx2oumQ1U',
    author: 'Bemnet Mesfin',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
} as const satisfies Record<string, ImageRecord>;

export type ImageName = keyof typeof images;
