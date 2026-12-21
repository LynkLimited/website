import rse from '@/content/rse-prices.json' with { type: 'json' };

/** The `marquee` namespace of one catalogue: each phrase in that catalogue's own language. */
export type MarqueeCopy = {
  pause: string;
  play: string;
  /** The positions' tag, "RSE close, {date}": where the prices are from, and their day. */
  prices: string;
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
 * The five Rwandan companies on the Rwanda Stock Exchange, after "Invest" (Daniel, R61, R64), each
 * with its own logo.
 *
 * Logos, re-encoded to 64px-tall PNGs from each company's own files: BK Group's site icon,
 * MTN's 2022 logo (Wikimedia Commons), Bralirwa's site wordmark (the Heineken line cropped off),
 * I&M's logo (Wikimedia Commons), Cimerwa's site icon. Used with Daniel's go-ahead; written
 * permission is on the launch list, as for the MoMo and Airtel Money marks.
 */
const COMPANIES = [
  {
    name: 'BK Group',
    ticker: 'BOK',
    logo: { src: '/brands/rse-bk.png', width: 64, height: 64, chip: 'bg-white' },
  },
  {
    name: 'MTN Rwanda',
    ticker: 'MTNR',
    logo: { src: '/brands/rse-mtn.png', width: 128, height: 64, chip: 'bg-[#FFCB05]' },
  },
  {
    name: 'Bralirwa',
    ticker: 'BLR',
    logo: { src: '/brands/rse-bralirwa.png', width: 266, height: 64, chip: 'bg-white' },
  },
  {
    name: 'I&M Bank Rwanda',
    ticker: 'IMR',
    logo: { src: '/brands/rse-im.png', width: 146, height: 64, chip: 'bg-white' },
  },
  {
    name: 'Cimerwa',
    ticker: 'CMR',
    logo: { src: '/brands/rse-cimerwa.png', width: 57, height: 64, chip: 'bg-white' },
  },
] as const;

export type Trend = 'up' | 'down' | 'flat';

/**
 * Each company's real closing price and its move since the previous close, as the RSE posted them
 * (R107, Daniel: "is there an institution you can call that gets you the real stock prices of
 * those companies? if yes, tie it"). The deploy reads them from rse.rw every weekday afternoon
 * (scripts/rse-prices.mjs); src/content/rse-prices.json keeps the last good read. Nothing here is
 * made up any more, so a quiet market shows as flat.
 */
export const positions = COMPANIES.map((company) => {
  const { close, previous } = rse.prices[company.ticker];
  const change = close / previous - 1;
  const trend: Trend = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  return { ...company, price: close, change, trend };
});

/** The day in Kigali (YYYY-MM-DD) the market closed at these prices (Kigali is UTC+2 all year). */
export const pricesDate = new Date(Date.parse(rse.updated) + 2 * 3_600_000)
  .toISOString()
  .slice(0, 10);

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
  flat: 'text-green-100',
  tag: 'bg-sun',
  tagText: 'text-green-950',
} as const;
