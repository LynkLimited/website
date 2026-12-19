import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FOOTER_ITEMS, SECTION_IDS } from '@/components/nav/items';
import { Footer } from '@/components/sections/Footer';
import { claims, type ClaimFlags } from '@/content/claims';
import { site } from '@/content/site';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const catalogues = { en, rw, fr };
type Locale = keyof typeof catalogues;

const render = (locale: Locale = 'en', flags: ClaimFlags = claims) =>
  html(
    <NextIntlClientProvider locale={locale} messages={catalogues[locale]} timeZone="Africa/Kigali">
      <Footer locale={locale} flags={flags} />
    </NextIntlClientProvider>,
  );

const decode = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attr = (attrs: string, name: string) => {
  const value = attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decode(value);
};
const text = (fragment: string) =>
  decode(fragment.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();

/** The anchors of one column: the list labelled by the column's heading. */
function column(out: string, id: string) {
  const heading = out.match(new RegExp(`<h2 id="${id}"[^>]*>([\\s\\S]*?)</h2>`));
  const list = out.match(new RegExp(`<ul aria-labelledby="${id}"[^>]*>([\\s\\S]*?)</ul>`));
  const links = [...(list?.[1] ?? '').matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map(
    ([, attrs, inner]) => ({
      href: attr(attrs, 'href'),
      label: attr(attrs, 'aria-label'),
      lang: attr(attrs, 'lang'),
      current: attr(attrs, 'aria-current'),
      text: text(inner),
    }),
  );
  return { heading: heading ? text(heading[1]) : undefined, links };
}

const navLabel = {
  save: en.nav.save,
  invest: en.nav.invest,
  'go-out': en.nav.goOut,
  circles: en.nav.circles,
  security: en.nav.security,
  'how-it-works': en.nav.howItWorks,
  faq: en.nav.faq,
};

describe('footer columns', () => {
  it('Product lists every page section from items.ts, as links to the home page', () => {
    const { heading, links } = column(render(), 'footer-product');
    expect(heading).toBe(en.footer.product);
    expect(links.map((l) => l.href)).toEqual(FOOTER_ITEMS.map((id) => `/en/#${id}`));
    expect(links.map((l) => l.text)).toEqual(FOOTER_ITEMS.map((id) => navLabel[id]));
    for (const id of FOOTER_ITEMS) expect(SECTION_IDS).toContain(id);
  });

  it('Company sends Join to the hero form and mails the fixed addresses in site.ts', () => {
    const { heading, links } = column(render(), 'footer-company');
    expect(heading).toBe(en.footer.company);
    expect(links).toEqual([
      expect.objectContaining({ href: '/en/#waitlist-hero', text: en.nav.join }),
      expect.objectContaining({ href: `mailto:${site.contactEmail}`, text: en.footer.contact }),
      expect.objectContaining({ href: `mailto:${site.careersEmail}`, text: en.footer.careers }),
    ]);
  });

  it('Legal links the privacy notice and the terms in the page language', () => {
    for (const locale of ['en', 'fr'] as const) {
      const { links } = column(render(locale), 'footer-legal');
      expect(links.map((l) => [l.href, l.text])).toEqual([
        [`/${locale}/privacy/`, catalogues[locale].footer.privacy],
        [`/${locale}/terms/`, catalogues[locale].footer.terms],
      ]);
    }
  });

  it('Follow links the four profiles in site.ts, TikTok included', () => {
    const { heading, links } = column(render(), 'footer-follow');
    expect(heading).toBe(en.footer.follow);
    expect(links.map((l) => [l.text, l.href])).toEqual([
      ['Instagram', site.social.instagram],
      ['X', site.social.x],
      ['LinkedIn', site.social.linkedin],
      ['TikTok', site.social.tiktok],
    ]);
  });

  it('Language links the same page in each language, each named in its own language', () => {
    const { heading, links } = column(render('fr'), 'footer-language');
    expect(heading).toBe(fr.nav.language);
    expect(links.map((l) => [l.text, l.href, l.lang])).toEqual([
      ['English', '/en/', 'en'],
      ['Ikinyarwanda', '/rw/', 'rw'],
      ['Français', '/fr/', 'fr'],
    ]);
    expect(links.filter((l) => l.current === 'true').map((l) => l.text)).toEqual(['Français']);
  });
});

describe('get the app', () => {
  it('ships on (R56) with "#" store links named for each store, in every language', () => {
    expect(site.appStoreUrl).toBe('#');
    expect(site.playStoreUrl).toBe('#');
    for (const locale of ['en', 'rw', 'fr'] as const) {
      const { heading, links } = column(render(locale), 'footer-app');
      expect(heading).toBe(catalogues[locale].footer.app);
      expect(links.map((l) => [l.label, l.href])).toEqual([
        [catalogues[locale].footer.appStore, site.appStoreUrl],
        [catalogues[locale].footer.playStore, site.playStoreUrl],
      ]);
    }
    expect(en.footer.appStore).toBe('Get Lynk on the App Store');
    expect(en.footer.playStore).toBe('Get Lynk on Google Play');
  });

  it('is gone entirely when the appStores claim is off', () => {
    const out = render('en', { ...claims, appStores: false });
    expect(out).not.toContain('footer-app');
    expect(out).not.toContain(en.footer.appStore);
    expect(out).not.toContain(en.footer.app);
  });

  it('resets the focus ring inside the white pill, where the dark one would be 1.6:1', () => {
    const pill = render().match(/<ul aria-labelledby="footer-app"[^>]*>/)![0];
    expect(pill).toContain('bg-white');
    expect(pill).toContain('[--focus-ring:hsl(var(--green-700))]');
  });
});

describe('footer copy', () => {
  it('carries the fixed disclaimer, never the licensed-partners sentence, and the font credit', () => {
    const out = text(render());
    expect(out).toContain(
      'Lynk is a technology company, not a bank. Investments can go down as well as up.',
    );
    expect(out).not.toMatch(/provided by licensed partners/i);
    expect(out).toContain('Satoshi © Indian Type Foundry');
    expect(out).toContain('ITF Free Font License');
  });

  it('closes with the copyright and a made-in line whose heart has a text equivalent', () => {
    const out = render();
    const year = new Date().getFullYear();
    expect(text(out)).toContain(`© ${year} ${site.name}. All rights reserved.`);
    // Screen readers hear "Built with love in Kigali."; the heart glyph itself is hidden.
    const made = out.match(/<p [^>]*data-made-in[^>]*>([\s\S]*?)<\/p>/)![1];
    expect(made).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(made).toContain('<span class="sr-only">love</span>');
    expect(text(made.replace(/<svg[\s\S]*?<\/svg>/g, ''))).toBe('Built with love in Kigali.');
  });

  it('holds no waitlist form (R52): Join is a link to the hero form', () => {
    const out = render();
    expect(out).not.toMatch(/<form|<input|<button/);
  });
});

describe('the giant wordmark', () => {
  it('is decoration: hidden from assistive tech and holding nothing focusable', () => {
    const out = render();
    const giant = out.match(/<div [^>]*data-giant-wordmark[^>]*>/)![0];
    expect(giant).toContain('aria-hidden="true"');
    const inner = out.slice(out.indexOf(giant));
    expect(inner).not.toMatch(/<a |<button|tabindex="0"/);
    expect(inner).toContain('>lynk</span>');
  });
});
