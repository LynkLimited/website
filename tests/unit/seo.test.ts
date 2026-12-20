import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { images } from '@/content/images';
import { privacy } from '@/content/legal/privacy';
import { LEGAL_UPDATED } from '@/content/legal/types';
import { blog, POSTS } from '@/content/pages/blog';
import { routing, type Locale } from '@/i18n/routing';
import { jsonLdHtml, organizationJsonLd, postJsonLd } from '@/lib/seo/json-ld';
import { metadataFor, pageMetadata } from '@/lib/seo/metadata';
import { cardFile, sharePage, sharePages, type Card } from '@/lib/seo/pages';
import { assertSiteMatchesBase, assertSiteUrl, SITE_URL } from '@/lib/seo/site-url';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

/**
 * SEO and link previews. Daniel: "implement the SEO portions, so when sharing a link, we see
 * proper images and best description and title on all".
 */

const MESSAGES = { en, rw, fr } as const;
const LOCALES = routing.locales;
const PRODUCTION = 'https://lynklimited.github.io/website';
const DESCRIPTION_MAX = 200;
const PATHS = (l: Locale) => [
  `/${l}/`,
  `/${l}/blog/`,
  ...POSTS.map((p) => `/${l}/blog/${p.id}/`),
  `/${l}/press/`,
  `/${l}/press-kit/`,
  `/${l}/privacy/`,
  `/${l}/terms/`,
];

describe('the site address every link and image is built on', () => {
  it('is the GitHub Pages address unless the build names another', () => {
    expect(assertSiteUrl(undefined)).toBe(PRODUCTION);
    expect(assertSiteUrl('')).toBe(PRODUCTION);
    expect(SITE_URL).toBe(PRODUCTION);
  });

  it("takes configure-pages' base_url, with or without a trailing slash, or a domain's root", () => {
    expect(assertSiteUrl('https://lynklimited.github.io/website')).toBe(PRODUCTION);
    expect(assertSiteUrl('https://lynklimited.github.io/website/')).toBe(PRODUCTION);
    expect(assertSiteUrl('https://lynk.rw')).toBe('https://lynk.rw');
    expect(assertSiteUrl('https://lynk.rw/')).toBe('https://lynk.rw');
  });

  it.each([
    'http://lynklimited.github.io/website',
    'lynklimited.github.io/website',
    '/website',
    'https://lynk.rw/a/b',
    'https://lynk.rw/?x=1',
    'https://lynk.rw/#top',
    'https://user@lynk.rw',
  ])('refuses %s', (value) => {
    expect(() => assertSiteUrl(value)).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it('must sit in the folder the site is built for, when it is built for one', () => {
    expect(() => assertSiteMatchesBase(PRODUCTION, '/website')).not.toThrow();
    expect(() => assertSiteMatchesBase('https://lynk.rw', '')).not.toThrow();
    // A preview at a domain's root still points its links at the live site.
    expect(() => assertSiteMatchesBase(PRODUCTION, '')).not.toThrow();
    expect(() => assertSiteMatchesBase('https://lynk.rw', '/website')).toThrow(/\/website/);
  });
});

describe('every page has a title, a description and a card of its own', () => {
  for (const l of LOCALES) {
    it(`${l}: ten pages, one per address`, () => {
      expect(sharePages(l).map((p) => p.path)).toEqual(PATHS(l));
    });

    it(`${l}: titles name Lynk, fit a search result and differ`, () => {
      const titles = sharePages(l).map((p) => p.title);
      for (const t of titles) {
        expect(t).not.toMatch(/[{}]/);
        // " | Lynk" only while it fits a search result; a longer title of its own stands alone.
        if (t.endsWith(' | Lynk')) expect(t.length, t).toBeLessThanOrEqual(70);
        else expect(/Lynk/.test(t) || `${t} | Lynk`.length > 70, t).toBe(true);
      }
      expect(new Set(titles).size).toBe(titles.length);
    });

    it(`${l}: descriptions are full sentences that differ and claim nothing gated`, () => {
      const descriptions = sharePages(l).map((p) => p.description);
      for (const d of descriptions) {
        expect(d.length, d).toBeGreaterThanOrEqual(50);
        expect(d.length, d).toBeLessThanOrEqual(DESCRIPTION_MAX);
        expect(d, d).toMatch(/[.!?]$/);
        expect(d).not.toMatch(/[{}]/);
        expect(d).not.toMatch(/licen[cs]ed|BNR|stored in Rwanda|\d+\s?%/i);
      }
      expect(new Set(descriptions).size).toBe(descriptions.length);
    });

    it(`${l}: the home page leads with the site's own title, then what Lynk is for`, () => {
      const m = MESSAGES[l];
      const home = sharePage(l, 'home');
      expect(home.title).toBe(m.meta.title);
      expect(home.description).toBe(m.meta.description);
      expect(m.meta.description.startsWith(m.hero.pill)).toBe(true);
      expect(home.card).toMatchObject({
        kicker: m.hero.pill,
        title: m.hero.title,
        muted: m.hero.titleMuted,
        photos: ['hero-circle', 'hero-invest', 'hero-events'],
      });
    });

    it(`${l}: a post's card is its own title on its own photo`, () => {
      for (const p of POSTS) {
        const page = sharePage(l, `blog-${p.id}`);
        expect(page.type).toBe('article');
        expect(page.published).toBe(p.date);
        const own = blog[l].posts[p.id].title;
        expect(page.title).toBe(`${own} | Lynk`.length <= 70 ? `${own} | Lynk` : own);
        expect(page.description).toBe(blog[l].posts[p.id].summary);
        expect(page.card.title).toBe(blog[l].posts[p.id].title);
        expect(page.card.photos).toEqual([p.image]);
      }
    });

    it(`${l}: every card has words and only photos the site has`, () => {
      for (const p of sharePages(l)) {
        expect(p.card.locale).toBe(l);
        expect(p.card.title.trim()).not.toBe('');
        for (const name of p.card.photos) expect(images).toHaveProperty(name);
        expect(p.image.alt.trim()).not.toBe('');
      }
    });
  }

  it('a summary too long for a search result keeps its whole first sentences', () => {
    const summary = privacy.fr.summary;
    expect(summary.length).toBeGreaterThan(DESCRIPTION_MAX);
    const d = sharePage('fr', 'privacy').description;
    expect(summary.startsWith(d)).toBe(true);
    expect(d).toMatch(/\.$/);
    // The card has room for the whole summary.
    expect(sharePage('fr', 'privacy').card.sub).toBe(summary);
  });

  it("the blog's card shows all four posts' photos", () => {
    expect(sharePage('en', 'blog').card.photos).toEqual(POSTS.map((p) => p.image));
  });
});

describe('card files', () => {
  const card: Card = { locale: 'en', title: 'Blog', photos: ['circles-table'] };

  it('are named for their page and a hash of what they show', () => {
    expect(cardFile('blog', card)).toMatch(/^og\/en\/blog-[0-9a-f]{8}\.jpg$/);
    expect(cardFile('blog', { ...card })).toBe(cardFile('blog', card));
  });

  it('get a new name when the words, the language or a photo change', () => {
    const base = cardFile('blog', card);
    expect(cardFile('blog', { ...card, title: 'Inyandiko' })).not.toBe(base);
    expect(cardFile('blog', { ...card, locale: 'fr' })).not.toBe(base.replace('/en/', '/fr/'));
    expect(cardFile('blog', { ...card, photos: ['faq-talk'] })).not.toBe(base);
  });
});

describe('page metadata', () => {
  const page = sharePage('en', 'blog-ikimina');
  const m = pageMetadata(page);

  it('resolves every link against the live site', () => {
    expect(String(m.metadataBase)).toBe(`${PRODUCTION}/`);
  });

  it('sets the exact title and the description', () => {
    expect(m.title).toEqual({ absolute: page.title });
    expect(m.description).toBe(page.description);
  });

  it('names the canonical address and the same page in every language', () => {
    expect(m.alternates).toEqual({
      canonical: '/en/blog/ikimina/',
      languages: {
        en: '/en/blog/ikimina/',
        rw: '/rw/blog/ikimina/',
        fr: '/fr/blog/ikimina/',
        'x-default': '/en/blog/ikimina/',
      },
    });
  });

  it('gives Open Graph a large image, its size, its words and the post date', () => {
    expect(m.openGraph).toEqual({
      type: 'article',
      publishedTime: '2026-12-18',
      siteName: 'Lynk',
      locale: 'en_RW',
      alternateLocale: ['rw_RW', 'fr_RW'],
      url: '/en/blog/ikimina/',
      title: page.title,
      description: page.description,
      images: [
        {
          url: `/${page.image.file}`,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: page.image.alt,
        },
      ],
    });
  });

  it('asks X and others for the large-image card', () => {
    expect(m.twitter).toEqual({
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [{ url: `/${page.image.file}`, alt: page.image.alt }],
    });
  });

  it('is what a page asks for by its language and key; nothing for an unknown one', () => {
    expect(metadataFor('fr', 'press')).toEqual(pageMetadata(sharePage('fr', 'press')));
    expect(metadataFor('xx', 'home')).toEqual({});
    expect(metadataFor('en', 'blog-nope')).toEqual({});
  });

  it('calls the home page a website, with no date', () => {
    const home = pageMetadata(sharePage('rw', 'home'));
    expect(home.openGraph).toMatchObject({ type: 'website', locale: 'rw_RW', url: '/rw/' });
    expect(home.openGraph).not.toHaveProperty('publishedTime');
  });
});

describe('sitemap.xml and robots.txt', () => {
  const entries = sitemap();

  it('list all thirty pages at their full address, each with its translations', () => {
    expect(entries.map((e) => e.url)).toEqual(
      LOCALES.flatMap((l) => PATHS(l).map((p) => `${PRODUCTION}${p}`)),
    );
    for (const e of entries) {
      const path = e.url.slice(PRODUCTION.length);
      const rest = path.slice(3); // after "/en"
      expect(e.alternates?.languages).toEqual({
        en: `${PRODUCTION}/en${rest}`,
        rw: `${PRODUCTION}/rw${rest}`,
        fr: `${PRODUCTION}/fr${rest}`,
        'x-default': `${PRODUCTION}/en${rest}`,
      });
    }
  });

  it('date only what has a real date: posts and the legal pages', () => {
    const at = (path: string) => entries.find((e) => e.url === `${PRODUCTION}${path}`)!;
    expect(at('/fr/blog/ikimina/').lastModified).toBe('2026-12-18');
    expect(at('/en/privacy/').lastModified).toBe(LEGAL_UPDATED);
    expect(at('/en/').lastModified).toBeUndefined();
  });

  it('robots.txt lets every crawler in and points at the sitemap', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${PRODUCTION}/sitemap.xml`,
    });
  });
});

describe('structured data (JSON-LD)', () => {
  it('names the company with its own facts only', () => {
    expect(organizationJsonLd()).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Lynk',
      legalName: 'Lynk Ltd',
      url: `${PRODUCTION}/en/`,
      logo: `${PRODUCTION}/press/lynk-logo.png`,
      email: 'hello@lynkinvest.app',
    });
  });

  it('describes a post: headline, summary, date, language, image and publisher', () => {
    const page = sharePage('fr', 'blog-split-tickets');
    expect(postJsonLd(page)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: blog.fr.posts['split-tickets'].title,
      description: blog.fr.posts['split-tickets'].summary,
      datePublished: '2026-12-04',
      inLanguage: 'fr',
      image: `${PRODUCTION}/${page.image.file}`,
      url: `${PRODUCTION}/fr/blog/split-tickets/`,
      mainEntityOfPage: `${PRODUCTION}/fr/blog/split-tickets/`,
      author: { '@type': 'Organization', name: 'Lynk', url: `${PRODUCTION}/en/` },
      publisher: { '@type': 'Organization', name: 'Lynk', url: `${PRODUCTION}/en/` },
    });
  });

  it('cannot close its own script tag', () => {
    expect(jsonLdHtml({ name: '</script><script>alert(1)</script>' })).not.toMatch(/</);
  });
});
