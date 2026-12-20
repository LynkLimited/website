import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { routing, type Locale } from '@/i18n/routing';
import { pagePath, sharePages, type SharePage } from './pages';
import { SITE_URL } from './site-url';

/** Open Graph wants language_TERRITORY: each of the site's languages, as used in Rwanda. */
const OG_LOCALE: Record<Locale, string> = { en: 'en_RW', rw: 'rw_RW', fr: 'fr_RW' };

/** The same page in every language, plus English for anyone whose language isn't one of them. */
export function languageAlternates(page: SharePage): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = pagePath(l, page.key);
  languages['x-default'] = pagePath(routing.defaultLocale, page.key);
  return languages;
}

/**
 * Title, description, canonical address, translations and share card for one page. Paths are
 * relative: Next resolves them against metadataBase, the live site's address with its folder.
 */
export function pageMetadata(page: SharePage): Metadata {
  const image = `/${page.image.file}`;
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: page.path, languages: languageAlternates(page) },
    openGraph: {
      type: page.type,
      ...(page.published ? { publishedTime: page.published } : {}),
      siteName: 'Lynk',
      locale: OG_LOCALE[page.locale],
      alternateLocale: routing.locales.filter((l) => l !== page.locale).map((l) => OG_LOCALE[l]),
      url: page.path,
      title: page.title,
      description: page.description,
      images: [{ url: image, width: 1200, height: 630, type: 'image/jpeg', alt: page.image.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [{ url: image, alt: page.image.alt }],
    },
  };
}

/** For a page's generateMetadata: its params' language and its key, or nothing if either is unknown. */
export function metadataFor(locale: string, key: string): Metadata {
  if (!hasLocale(routing.locales, locale)) return {};
  const page = sharePages(locale).find((p) => p.key === key);
  return page ? pageMetadata(page) : {};
}
