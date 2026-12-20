import { createHash } from 'node:crypto';
import { images, type ImageName } from '@/content/images';
import { privacy } from '@/content/legal/privacy';
import { terms } from '@/content/legal/terms';
import { LEGAL_UPDATED, type LegalDoc } from '@/content/legal/types';
import { blog, POSTS, type PostId } from '@/content/pages/blog';
import { press } from '@/content/pages/press';
import { pressKit } from '@/content/pages/press-kit';
import type { Locale } from '@/i18n/routing';
import en from '../../../messages/en.json' with { type: 'json' };
import fr from '../../../messages/fr.json' with { type: 'json' };
import rw from '../../../messages/rw.json' with { type: 'json' };

/**
 * What each page shows when its link is shared or found: its title, its description and the
 * card drawn for it (Daniel: "proper images and best description and title on all"). Every word
 * is the page's own copy in its own language, so nothing here needs translating.
 *
 * Cards are drawn by `npm run og` (scripts/build-og.mjs) into public/og/. A card's file name
 * carries a hash of what it shows, so changed words get a new file and no app keeps showing an
 * old one from its cache. Bump CARD_VERSION when the drawing itself changes.
 */
export const CARD_VERSION = 1;

export type PageKey =
  'home' | 'blog' | `blog-${PostId}` | 'press' | 'press-kit' | 'privacy' | 'terms';

/** What a card shows: a small line above, the title (and its muted second line), and photos. */
export type Card = {
  locale: Locale;
  kicker?: string;
  title: string;
  muted?: string;
  sub?: string;
  /** 0 shows the Lynk mark, 1 a photo, 3 the hero's three moments, 4 a grid. */
  photos: ImageName[];
};

export type SharePage = {
  key: PageKey;
  locale: Locale;
  /** From the site's root, with the trailing slash the static export serves. */
  path: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  published?: string;
  /** For the sitemap: only pages with a real date carry one. */
  modified?: string;
  card: Card;
  image: { file: string; alt: string };
};

const MESSAGES: Record<Locale, typeof en> = { en, rw, fr };
const SITE_NAME = 'Lynk';
/** Search results show about 60 to 70 characters of a title. */
const TITLE_MAX = 70;
/** And about 160 of a description; apps show less. Longer copy keeps its whole first sentences. */
export const DESCRIPTION_MAX = 200;

/** "Title | Lynk" while that fits a search result; a longer title of its own stands alone. */
const withSite = (title: string) => {
  const full = `${title} | ${SITE_NAME}`;
  return full.length <= TITLE_MAX ? full : title;
};

/** The text, or as many of its whole leading sentences as fit DESCRIPTION_MAX. */
function fit(text: string): string {
  if (text.length <= DESCRIPTION_MAX) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)/g) ?? [text];
  let out = '';
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > DESCRIPTION_MAX) break;
    out += sentence;
  }
  return out.trim() || text.slice(0, DESCRIPTION_MAX);
}

const PATHS: Record<Exclude<PageKey, `blog-${PostId}`>, string> = {
  home: '',
  blog: 'blog/',
  press: 'press/',
  'press-kit': 'press-kit/',
  privacy: 'privacy/',
  terms: 'terms/',
};

export function pagePath(locale: Locale, key: PageKey): string {
  const rest = key.startsWith('blog-') ? `blog/${key.slice(5)}/` : PATHS[key as keyof typeof PATHS];
  return `/${locale}/${rest}`;
}

export function cardFile(key: PageKey, card: Card): string {
  const hash = createHash('sha256')
    .update(
      JSON.stringify({
        v: CARD_VERSION,
        key,
        card,
        // A photo replaced under the same name changes its record (source, size), so its card too.
        photos: card.photos.map((name) => images[name]),
      }),
    )
    .digest('hex')
    .slice(0, 8);
  return `og/${card.locale}/${key}-${hash}.jpg`;
}

/** Fills {privacy}, {terms} and {kit} with the words the page shows as links. */
function plain(text: string, words: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (all, name: string) => words[name] ?? all);
}

function legal(locale: Locale, doc: LegalDoc) {
  const words = { privacy: MESSAGES[locale].legal.privacy, terms: MESSAGES[locale].legal.terms };
  return {
    title: withSite(doc.title),
    description: plain(doc.summary, words),
    modified: LEGAL_UPDATED,
    card: { title: doc.title, sub: plain(doc.summary, words), photos: [] },
  };
}

function page(
  locale: Locale,
  key: PageKey,
  p: {
    title: string;
    description: string;
    card: Omit<Card, 'locale'>;
    type?: SharePage['type'];
    published?: string;
    modified?: string;
  },
): SharePage {
  const card: Card = { locale, ...p.card };
  return {
    key,
    locale,
    path: pagePath(locale, key),
    title: p.title,
    description: fit(p.description),
    type: p.type ?? 'website',
    ...(p.published ? { published: p.published } : {}),
    ...(p.modified ? { modified: p.modified } : {}),
    card,
    image: {
      file: cardFile(key, card),
      alt: `${SITE_NAME}: ${[card.title, card.muted].filter(Boolean).join(' ')}`,
    },
  };
}

export function sharePages(locale: Locale): SharePage[] {
  const m = MESSAGES[locale];
  const b = blog[locale];
  const pr = press[locale];
  const kit = pressKit[locale];

  return [
    page(locale, 'home', {
      title: m.meta.title,
      description: m.meta.description,
      card: {
        kicker: m.hero.pill,
        title: m.hero.title,
        muted: m.hero.titleMuted,
        photos: ['hero-circle', 'hero-invest', 'hero-events'],
      },
    }),
    page(locale, 'blog', {
      title: withSite(b.title),
      description: b.lead,
      card: { title: b.title, sub: b.lead, photos: POSTS.map((p) => p.image) },
    }),
    ...POSTS.map((p) =>
      page(locale, `blog-${p.id}`, {
        title: withSite(b.posts[p.id].title),
        description: b.posts[p.id].summary,
        type: 'article',
        published: p.date,
        modified: p.date,
        card: {
          kicker: `${b.title} · ${b.topics[p.topic]}`,
          title: b.posts[p.id].title,
          photos: [p.image],
        },
      }),
    ),
    page(locale, 'press', {
      title: withSite(pr.title),
      description: plain(pr.lead, { kit: pr.kit }),
      card: { title: pr.title, sub: plain(pr.lead, { kit: pr.kit }), photos: [] },
    }),
    page(locale, 'press-kit', {
      title: withSite(kit.title),
      description: kit.lead,
      card: { title: kit.title, sub: kit.lead, photos: [] },
    }),
    page(locale, 'privacy', legal(locale, privacy[locale])),
    page(locale, 'terms', legal(locale, terms[locale])),
  ];
}

export function sharePage(locale: Locale, key: PageKey): SharePage {
  const found = sharePages(locale).find((p) => p.key === key);
  if (!found) throw new Error(`No page ${key} in ${locale}.`);
  return found;
}
