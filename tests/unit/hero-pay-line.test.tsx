import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Hero } from '@/components/sections/Hero';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const catalogues = { en, fr, rw };
const render = (locale: keyof typeof catalogues) =>
  html(
    <NextIntlClientProvider locale={locale} messages={catalogues[locale]} timeZone="Africa/Kigali">
      <Hero mode={{ mode: 'live', endpoint: 'https://x/join' }} />
    </NextIntlClientProvider>,
  );
const payLine = (out: string) => out.match(/<p class="pay-line[^"]*"[^>]*>([\s\S]*?)<\/p>/)![1];

/** What a screen reader reads: aria-hidden parts dropped, images by their alt text. */
function accessibleText(fragment: string) {
  return fragment
    .replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

describe('the hero pay line', () => {
  it.each([
    // Daniel's third sentence, said once, by the marks themselves (R72).
    ['en', 'Pay straight from MTN MoMo or Airtel Money'],
    ['fr', 'Payez directement avec MTN MoMo ou Airtel Money'],
    ['rw', 'Ishyura biturutse kuri MTN MoMo cyangwa Airtel Money'],
  ] as const)('reads as one full sentence in %s', (locale, sentence) => {
    expect(accessibleText(payLine(render(locale)))).toBe(sentence);
  });

  it('shows the two marks as same-origin images with fixed dimensions, never inline SVG', () => {
    const line = payLine(render('en'));
    const imgs = line.match(/<img[^>]*>/g) ?? [];
    expect(imgs).toHaveLength(2);
    const [momo, airtel] = imgs;
    expect(momo).toMatch(/src="\/brands\/mtn-momo\.png"/);
    expect(momo).toContain('alt="MTN MoMo"');
    expect(airtel).toMatch(/src="\/brands\/airtel-money\.png"/);
    expect(airtel).toContain('alt="Airtel Money"');
    for (const img of imgs) {
      expect(img).toMatch(/width="\d+"/);
      expect(img).toMatch(/height="\d+"/);
    }
    expect(line).not.toContain('<svg');
  });

  it('puts the Rwanda flag in the kicker, before "Coming soon in Rwanda", with no pill', () => {
    const out = render('en');
    const kicker = out.match(/<p[^>]*data-intro="0"[^>]*>[\s\S]*?<\/p>/)![0];
    expect(kicker).toContain('data-flag="rw"');
    expect(kicker.indexOf('data-flag="rw"')).toBeLessThan(kicker.indexOf(en.hero.pill));
    expect(kicker).not.toMatch(/rounded-full|border/);
    expect(kicker).not.toContain('<a ');
  });
});

describe('the hero copy (Daniel, 19 Dec)', () => {
  it('says what Lynk does in his words', () => {
    expect(en.hero.title).toBe('Save, invest and much more.');
    expect(en.hero.titleMuted).toBe('All in one app.');
    // His third sentence, "Pay straight from MTN MoMo or Airtel Money.", is the pay line under
    // the button, carried by the two marks (R72): said once, and the button stays in view.
    expect(en.hero.lead).toBe(
      'Grow your savings, own Rwandan shares and bonds with small amounts, and pay for the ' +
        'concerts and events you love. Do it on your own, or with your ikimina in a Lynk circle.',
    );
  });

  it('carries the same two sentences and the ikimina in French and Kinyarwanda', () => {
    for (const m of [fr, rw]) {
      expect(m.hero.lead.split(/(?<=\.)\s+/)).toHaveLength(2);
      expect(m.hero.lead).toContain('ikimina');
      expect(m.hero.lead).not.toContain('MoMo');
      expect(m.hero.title).not.toBe(en.hero.title);
    }
  });
});
