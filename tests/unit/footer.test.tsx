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
      inner,
    }),
  );
  return { heading: heading ? text(heading[1]) : undefined, links };
}

const navLabel = {
  save: en.nav.save,
  invest: en.nav.invest,
  tickets: en.nav.tickets,
  circles: en.nav.circles,
  security: en.nav.security,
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

  it('Company sends Join to the hero form, mails careers, then blog, press and press kit (R96)', () => {
    expect(site.careersEmail).toBe('careers@lynkinvest.app'); // Daniel (R79)
    const { heading, links } = column(render(), 'footer-company');
    expect(heading).toBe(en.footer.company);
    expect(links).toEqual([
      expect.objectContaining({ href: '/en/#waitlist-hero', text: en.nav.join }),
      expect.objectContaining({ href: `mailto:${site.careersEmail}`, text: en.footer.careers }),
      expect.objectContaining({ href: '/en/blog/', text: 'Blog' }),
      expect.objectContaining({ href: '/en/press/', text: 'Press' }),
      expect.objectContaining({ href: '/en/press-kit/', text: 'Press kit' }),
    ]);
    const fr = column(render('fr'), 'footer-company').links.map((l) => l.text);
    expect(fr.slice(2)).toEqual(['Blog', 'Presse', 'Kit presse']);
  });

  it("Contact shows Daniel's email, phone and address, each written out (R78)", () => {
    // Daniel, 20 Dec: the details exactly as he gave them.
    expect(site.contactEmail).toBe('hello@lynkinvest.app');
    expect(site.contactPhone).toBe('+250 791 949 244');
    expect(site.address).toEqual(['Zindiro, Kinyaga, Bumbogo,', 'Gasabo, Kigali, Rwanda']);
    for (const locale of ['en', 'rw', 'fr'] as const) {
      const out = render(locale);
      const { heading, links } = column(out, 'footer-contact');
      expect(heading).toBe(catalogues[locale].footer.contact);
      expect(links.map((l) => [l.href, l.text])).toEqual([
        ['mailto:hello@lynkinvest.app', 'hello@lynkinvest.app'],
        ['tel:+250791949244', '+250 791 949 244'],
      ]);
      // One <address> holds all three, the street address on Daniel's two lines, kept from
      // machine translation (place names).
      const address = out.match(/<address([^>]*)>([\s\S]*?)<\/address>/);
      expect(address).not.toBeNull();
      expect(attr(address![1], 'translate')).toBe('no');
      expect(address![2]).toContain('aria-labelledby="footer-contact"');
      expect(address![2]).toMatch(/Zindiro, Kinyaga, Bumbogo,<br\/>Gasabo, Kigali, Rwanda/);
      // The mailbox is linked once in the footer, not again under Company.
      expect(out.match(/href="mailto:hello@lynkinvest\.app"/g)).toHaveLength(1);
    }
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

  it('Follow is a row of icons for the four profiles in site.ts, each named, no names shown', () => {
    const { heading, links } = column(render(), 'footer-follow');
    expect(heading).toBe(en.footer.follow);
    expect(links.map((l) => [l.label, l.href])).toEqual([
      ['Instagram', site.social.instagram],
      ['X', site.social.x],
      ['LinkedIn', site.social.linkedin],
      ['TikTok', site.social.tiktok],
    ]);
    // Daniel (R63): "instead of adding the name, just put them ... side by side in a row".
    for (const l of links) {
      expect(l.text).toBe('');
      expect(l.inner).toMatch(/<svg[^>]*aria-hidden="true"/);
    }
    const list = render().match(/<ul aria-labelledby="footer-follow"[^>]*>/)![0];
    expect(list).toMatch(/class="[^"]*\bflex-row\b/);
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

  it('Language sets the three side by side, each with its flag (R63)', () => {
    const { links } = column(render('en'), 'footer-language');
    expect(links.map((l) => l.inner.match(/data-flag="(\w+)"/)?.[1])).toEqual(['gb', 'rw', 'fr']);
    const list = render().match(/<ul aria-labelledby="footer-language"[^>]*>/)![0];
    expect(list).toMatch(/class="[^"]*\bflex-row\b/);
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

  it("draws the stores' own marks, not an icon set's drawing of them (R63)", () => {
    const { links } = column(render(), 'footer-app');
    // Simple Icons 16.41.0 (CC0): Apple's apple, Google Play's play mark.
    expect(links[0].inner).toContain('d="M12.152 6.896c');
    expect(links[1].inner).toContain('d="M22.018 13.298l');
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
  it("carries the disclaimer with Daniel's investing words (R90), and no type credit", () => {
    const out = text(render());
    expect(out).toContain(
      'Lynk is a technology company, not a bank. Investing will be offered through a licensed broker partner, subject to regulatory approval.',
    );
    // R90 replaced the old short line; R92 (Daniel) took out the advice and shares sentences.
    expect(out).not.toContain('Investments can go down as well as up.');
    expect(out).not.toMatch(/financial advice|value of shares|get back less/i);
    expect(out).not.toMatch(/provided by licensed partners/i);
    // Daniel (R63): a professional site doesn't name its typefaces.
    expect(out).not.toMatch(/Typeface|Satoshi|Indian Type Foundry|Font License/i);
  });

  it('closes with the company line (R90) and a made-in line whose heart has a text equivalent', () => {
    const out = render();
    const year = new Date().getFullYear();
    // Daniel (R90): "© 2026 Lynk Ltd, registered in Rwanda". One copyright line. R108 took the TIN out.
    expect(text(out)).toContain(`© ${year} Lynk Ltd, registered in Rwanda.`);
    expect(text(out)).not.toMatch(/TIN|156077063/);
    expect(text(out)).not.toContain('All rights reserved');
    expect(out.match(/©/g)).toHaveLength(1);
    // Screen readers hear "Built with love in Kigali."; the heart glyph itself is hidden.
    const made = out.match(/<p [^>]*data-made-in[^>]*>([\s\S]*?)<\/p>/)![1];
    expect(made).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(made).toContain('<span class="sr-only">love</span>');
    expect(text(made.replace(/<svg[\s\S]*?<\/svg>/g, ''))).toBe('Built with love in Kigali.');
  });

  it('gives the company line and the investing words in French and Kinyarwanda too (R90)', () => {
    const year = new Date().getFullYear();
    const fr = text(render('fr'));
    expect(fr).toContain(`© ${year} Lynk Ltd, immatriculée au Rwanda.`);
    expect(fr).not.toMatch(/TIN|156077063/);
    expect(fr).toContain('courtier partenaire agréé');
    expect(fr).not.toMatch(/conseil financier|valeur des actions/);
    expect(fr).not.toContain('Tous droits réservés');
    const rw = text(render('rw'));
    expect(rw).toContain(`© ${year} Lynk Ltd, ikigo cyanditswe mu Rwanda.`);
    expect(rw).not.toMatch(/TIN|156077063/);
    expect(rw).toContain("bitegereje kwemezwa n'inzego zibishinzwe.");
    expect(rw).not.toMatch(/ntitanga inama|Agaciro k'imigabane/);
    expect(rw).not.toContain('Uburenganzira bwose burasigasiwe');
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
