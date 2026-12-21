import type { Locale } from '@/i18n/routing';

const tags: Record<Locale, string> = { en: 'en-RW', fr: 'fr-RW', rw: 'rw-RW' };

/** Whole francs with the RWF code, per locale: mockup amounts and the RSE's share prices. */
export function formatRwf(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(tags[locale], {
    style: 'currency',
    currency: 'RWF',
    currencyDisplay: 'code',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * A share's move since the previous close (the marquee's RSE positions): signed, one decimal, with
 * a true minus sign, in the page language's percent style. No move is "0.0%", with no sign.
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

/**
 * A calendar date (YYYY-MM-DD), day month year in every language: "20 December 2026",
 * "20 décembre 2026", "20 Ukuboza 2026". The month name comes from Intl; the order is fixed,
 * since Intl writes Kinyarwanda year first.
 */
export function formatDate(iso: string, locale: Locale): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = new Intl.DateTimeFormat(tags[locale], { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
  return `${d} ${month} ${y}`;
}

/** A day and month (YYYY-MM-DD in): "18 December", "18 décembre", "18 Ukuboza". */
export function formatDayMonth(iso: string, locale: Locale): string {
  return formatDate(iso, locale).replace(/ \d{4}$/, '');
}
