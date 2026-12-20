import { site } from '@/content/site';
import type { SharePage } from './pages';
import { SITE_URL } from './site-url';

/**
 * Structured data for search engines: who publishes the site, and what each post is. Only facts
 * the site already states (name, legal name, email, logo, a post's own words and date).
 */
const HOME = `${SITE_URL}/en/`;
const PUBLISHER = { '@type': 'Organization', name: site.name, url: HOME } as const;

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    legalName: site.legalName,
    url: HOME,
    logo: `${SITE_URL}/press/lynk-logo.png`,
    email: site.contactEmail,
  };
}

export function postJsonLd(page: SharePage) {
  const url = `${SITE_URL}${page.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: page.card.title,
    description: page.description,
    datePublished: page.published,
    inLanguage: page.locale,
    image: `${SITE_URL}/${page.image.file}`,
    url,
    mainEntityOfPage: url,
    author: PUBLISHER,
    publisher: PUBLISHER,
  };
}

/** JSON for a <script type="application/ld+json">, with every "<" escaped so it can't end the tag. */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
