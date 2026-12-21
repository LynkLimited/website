/** The `marquee` namespace of one catalogue: each phrase in that catalogue's own language. */
export type MarqueeCopy = {
  pause: string;
  play: string;
  example: string;
  save: string;
  invest: string;
  tickets: string;
  builtIn: string;
  ikimina: string;
  comingSoon: string;
};

/**
 * What the band says, in order. Every phrase is true today and no bigger than the hero's own
 * claims: the three things Lynk is for, where it is made, and that it is coming. No numbers: the
 * +250 phrase went in R106 (Daniel: "hide ... the number in the marquee"). Each group opens with
 * its icon (Marquee.tsx).
 */
const GROUPS = [
  'save',
  'invest',
  'tickets',
  'builtIn',
  'ikimina',
  'comingSoon',
] as const satisfies readonly (keyof MarqueeCopy)[];

export type GroupKey = (typeof GROUPS)[number];
export type MarqueeGroup = { key: GroupKey; text: string };

/**
 * Each phrase once, in the page's language only (Daniel, R80: "if the current selected language
 * is English, show only English"). It used to say each in all three, for charm.
 */
export function marqueeGroups(copy: MarqueeCopy): MarqueeGroup[] {
  return GROUPS.map((key) => ({ key, text: copy[key].trim() }));
}

/**
 * Example positions after "Invest" (Daniel, R61, R64): the five Rwandan companies on the Rwanda
 * Stock Exchange, each with its own logo and its real share price; only the moves are made up,
 * always under a visible "Example" tag. One falls, so the strip never reads as a promise of gains.
 *
 * Prices: the RSE board as of 18 December 2026, 08:30 (wallflake.com/exchanges/rse-rwanda; the
 * RSE's own site did not answer). They age: refresh them before launch.
 *
 * Logos, re-encoded to 64px-tall PNGs from each company's own files: BK Group's site icon,
 * MTN's 2022 logo (Wikimedia Commons), Bralirwa's site wordmark (the Heineken line cropped off),
 * I&M's logo (Wikimedia Commons), Cimerwa's site icon. Used with Daniel's go-ahead; written
 * permission is on the launch list, as for the MoMo and Airtel Money marks.
 */
export const examplePositions = [
  {
    name: 'BK Group',
    ticker: 'BOK',
    price: 730,
    change: 0.012,
    logo: { src: '/brands/rse-bk.png', width: 64, height: 64, chip: 'bg-white' },
  },
  {
    name: 'MTN Rwanda',
    ticker: 'MTNR',
    price: 218,
    change: 0.009,
    logo: { src: '/brands/rse-mtn.png', width: 128, height: 64, chip: 'bg-[#FFCB05]' },
  },
  {
    name: 'Bralirwa',
    ticker: 'BLR',
    price: 583,
    change: -0.004,
    logo: { src: '/brands/rse-bralirwa.png', width: 266, height: 64, chip: 'bg-white' },
  },
  {
    name: 'I&M Bank Rwanda',
    ticker: 'IMR',
    price: 127,
    change: 0.016,
    logo: { src: '/brands/rse-im.png', width: 146, height: 64, chip: 'bg-white' },
  },
  {
    name: 'Cimerwa',
    ticker: 'CMR',
    price: 168,
    change: -0.006,
    logo: { src: '/brands/rse-cimerwa.png', width: 57, height: 64, chip: 'bg-white' },
  },
] as const;

/**
 * The band's fill and text, and the positions pill's. The fills are accents beyond the green scale
 * (spec §19.13, R53, R61), declared as tokens in globals.css; every pair is at least 4.5:1
 * (unit-tested).
 */
export const marqueeTone = { band: 'bg-sun', text: 'text-green-950' } as const;
export const stockTone = {
  pill: 'bg-green-950',
  name: 'text-white',
  price: 'text-green-100',
  up: 'text-green-400',
  down: 'text-coral',
  tag: 'bg-sun',
  tagText: 'text-green-950',
} as const;
