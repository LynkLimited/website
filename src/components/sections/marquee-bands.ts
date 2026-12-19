import { routing, type Locale } from '@/i18n/routing';

/** The `marquee` namespace of one catalogue: each phrase in that catalogue's own language. */
export type MarqueeCopy = {
  pause: string;
  play: string;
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
 * What each band says. Every phrase is true today and no bigger than the hero's own claims:
 * the three things Lynk is for, where it is made, that it is coming, and the +250 it signs up.
 */
const BANDS = {
  a: ['save', 'invest', 'goOut'],
  b: ['builtIn', 'ikimina', 'comingSoon', 'phone'],
} as const satisfies Record<string, readonly (keyof MarqueeCopy)[]>;

export type BandKey = keyof typeof BANDS;

/**
 * The bands mix the three languages for charm: each phrase is said in the page's language, then
 * in the other two. A phrase that reads the same in every language (Ikimina, +250) is said once.
 */
export function marqueeBands(
  locale: Locale,
  copy: Record<Locale, MarqueeCopy>,
): Record<BandKey, MarqueeItem[]> {
  const order = [locale, ...routing.locales.filter((l) => l !== locale)];
  const band = (keys: readonly (keyof MarqueeCopy)[]) =>
    keys.flatMap((key) => {
      const said = new Set<string>();
      return order.flatMap((lang) => {
        const text = copy[lang][key].trim();
        if (said.has(text.toLocaleLowerCase())) return [];
        said.add(text.toLocaleLowerCase());
        return [{ text, lang }];
      });
    });
  return { a: band(BANDS.a), b: band(BANDS.b) };
}

/**
 * Each band's fill and text. The fills are accents beyond the green scale (spec §19.13, R53),
 * declared as tokens in globals.css; every pair is at least 4.5:1 (unit-tested).
 */
export const marqueeTones = {
  a: { band: 'bg-sun', text: 'text-green-950' },
  b: { band: 'bg-green-500', text: 'text-green-950' },
} as const satisfies Record<BandKey, { band: string; text: string }>;
