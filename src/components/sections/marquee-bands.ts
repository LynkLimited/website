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
 * Simulated positions after "Invest" (Daniel, R61), on the precedent of the Invest mockup (spec
 * call 21): Rwanda Stock Exchange companies named as plain text, no logos, illustrative moves only,
 * always under a visible "Example" tag. One falls, so the strip never reads as a promise of gains.
 */
export const examplePositions = [
  { name: 'BK Group', change: 0.024 },
  { name: 'MTN Rwanda', change: 0.011 },
  { name: 'Bralirwa', change: -0.006 },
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
  up: 'text-green-400',
  down: 'text-coral',
  tag: 'bg-sun',
  tagText: 'text-green-950',
} as const;
