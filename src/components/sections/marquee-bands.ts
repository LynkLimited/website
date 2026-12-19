import { routing, type Locale } from '@/i18n/routing';

/** The `marquee` namespace of one catalogue: each phrase in that catalogue's own language. */
export type MarqueeCopy = {
  pause: string;
  play: string;
  example: string;
  save: string;
  invest: string;
  goOut: string;
  builtIn: string;
  ikimina: string;
  comingSoon: string;
  phone: string;
};

export type MarqueeItem = { text: string; lang: Locale };

/**
 * What the band says, in order. Every phrase is true today and no bigger than the hero's own
 * claims: the three things Lynk is for, where it is made, that it is coming, and the +250 it
 * signs up. Each group opens with its icon (Marquee.tsx).
 */
const GROUPS = [
  'save',
  'invest',
  'goOut',
  'builtIn',
  'ikimina',
  'comingSoon',
  'phone',
] as const satisfies readonly (keyof MarqueeCopy)[];

export type GroupKey = (typeof GROUPS)[number];
export type MarqueeGroup = { key: GroupKey; phrases: MarqueeItem[] };

/**
 * The band mixes the three languages for charm: each phrase is said in the page's language, then
 * in the other two. A phrase that reads the same in every language (Ikimina, +250) is said once.
 */
export function marqueeGroups(locale: Locale, copy: Record<Locale, MarqueeCopy>): MarqueeGroup[] {
  const order = [locale, ...routing.locales.filter((l) => l !== locale)];
  return GROUPS.map((key) => {
    const said = new Set<string>();
    return {
      key,
      phrases: order.flatMap((lang) => {
        const text = copy[lang][key].trim();
        if (said.has(text.toLocaleLowerCase())) return [];
        said.add(text.toLocaleLowerCase());
        return [{ text, lang }];
      }),
    };
  });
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
