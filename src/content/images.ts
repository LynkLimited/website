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
  // The sections below the hero (R76), each a placeholder like the hero's. Only two name Kigali,
  // because only their photographers place them there.
  // Friends laughing around a restaurant table (place not stated). Cropped above the table, whose
  // placemat and a bottle carry brand prints.
  'circles-table': {
    width: 1600,
    height: 1133,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/iu5u3JrguHU',
    author: 'Jim Nyamao',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // A young woman in headphones smiling at her phone (place not stated). Cropped above a patch on
  // her jacket.
  'save-phone': {
    width: 1600,
    height: 880,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/nBiJoRbVHmA',
    author: 'Akinyemi Gbadamosi',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // A glass office building against a blue sky, Kigali (the photographer's own location). No sign.
  'invest-office': {
    width: 1440,
    height: 2160,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/ePFUrcW-j60',
    author: 'Vitalis Nwenyi',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // Fans singing along at a Zambian musician's concert, in black and white (place not stated).
  // Cropped right of a drinks can and its brand.
  'goout-concert': {
    width: 1415,
    height: 1596,
    widths: [480, 960],
    source: 'https://unsplash.com/photos/sdLor2IlhM4',
    author: 'Gift Kasweka',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // Three friends with painted faces watching a match (place not stated). The glass in front is
  // cropped off.
  'goout-match': {
    width: 1600,
    height: 960,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/KwNOm4j5TG4',
    author: 'Christian Agbede',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // Drummers carrying their drums at sunset, Africa Haguruka 2023 in Kigali (the photographer's
  // own words). A banner on the left edge is cropped off.
  'goout-festival': {
    width: 1600,
    height: 1149,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/4Ao1XfeaMWM',
    author: 'kelly UMURINGA',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // R77. Security: a young man smiling down at his phone, earphones in, against a grey wall
  // (Nigeria, the photographer's words). No phone face or logo in frame.
  'security-phone': {
    width: 1600,
    height: 2000,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/81fRHbVliQI',
    author: 'Emmanuel Ikwuegbu',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
  // R77. FAQ: a woman in a bright headwrap and a young man laughing as they talk on a sofa
  // (place not stated). An abstract painting hangs behind them; no sign or brand in frame.
  'faq-talk': {
    width: 1600,
    height: 1067,
    widths: [480, 960, 1440],
    source: 'https://unsplash.com/photos/U7zb_4mTVPQ',
    author: 'Iwaria Inc.',
    licence: 'Unsplash License',
    status: 'placeholder',
  },
} as const satisfies Record<string, ImageRecord>;

export type ImageName = keyof typeof images;
