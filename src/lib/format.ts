import type { Locale } from '@/i18n/routing';

const tags: Record<Locale, string> = { en: 'en-RW', fr: 'fr-RW', rw: 'rw-RW' };

/** Illustrative mockup amounts only: whole francs with the RWF code, per locale. */
export function formatRwf(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(tags[locale], {
    style: 'currency',
    currency: 'RWF',
    currencyDisplay: 'code',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * An illustrative share-price move (the marquee's example positions): signed, one decimal, with a
 * true minus sign, in the page language's percent style.
 */
export function formatChange(change: number, locale: Locale): string {
  return new Intl.NumberFormat(tags[locale], {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })
    .format(change)
    .replace('-', '−');
}
