import { POSTS } from '@/content/pages/blog';

export const NAV_ITEMS = ['save', 'invest', 'tickets', 'circles', 'security'] as const;
export type NavItem = (typeof NAV_ITEMS)[number];

/**
 * Every section id the page renders. The only fragments the language switch may carry over.
 * There is no `join` (final CTA) any more: the hero form is the only form (R52).
 */
export const SECTION_IDS = [
  'top',
  'features',
  'partners',
  'circles',
  'invest',
  'save',
  'tickets',
  'security',
  'our-partners',
  'faq',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/**
 * The footer's Product column: the nav's sections, then the rest of the page. A later section
 * joins the footer by being added here (and to SECTION_LABEL_KEY).
 */
export const FOOTER_ITEMS = [...NAV_ITEMS, 'faq'] as const satisfies readonly SectionId[];
export type FooterItem = (typeof FOOTER_ITEMS)[number];

/** The `nav` catalogue key that names each linked section. */
export const SECTION_LABEL_KEY = {
  save: 'save',
  invest: 'invest',
  tickets: 'tickets',
  circles: 'circles',
  security: 'security',
  faq: 'faq',
} as const satisfies Record<FooterItem, string>;

/** `location.hash` is user-controlled: keep it only if it is exactly `#` plus a known section id. */
export function safeHash(hash: string): string {
  return (SECTION_IDS as readonly string[]).includes(hash.slice(1)) && hash[0] === '#' ? hash : '';
}

export const LANGUAGES = [
  { locale: 'en', name: 'English', code: 'EN' },
  { locale: 'rw', name: 'Ikinyarwanda', code: 'RW' },
  { locale: 'fr', name: 'Français', code: 'FR' },
] as const;

/** Pages other than home, which the language switch keeps you on: each blog post too (R97). */
const PAGE_SUFFIXES: readonly string[] = [
  'privacy/',
  'terms/',
  'blog/',
  'press/',
  'press-kit/',
  ...POSTS.map((p) => `blog/${p.id}/`),
];

/**
 * Where we are, derived from the pathname but only ever from allow-lists: `suffix` is `''` or one
 * of PAGE_SUFFIXES (anything else falls back to `''`), so the pathname is never echoed.
 */
export function pageInfo(pathname: string | null, locale: string) {
  const path = (pathname ?? '').replace(/\/+$/, '');
  const rest = path.startsWith(`/${locale}/`) ? `${path.slice(locale.length + 2)}/` : '';
  const suffix = PAGE_SUFFIXES.includes(rest) ? rest : '';
  return { suffix, isHome: path === `/${locale}` };
}
