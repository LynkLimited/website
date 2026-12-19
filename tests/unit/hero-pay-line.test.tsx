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
    ['en', 'Pay with MTN MoMo and Airtel Money'],
    ['fr', 'Payez avec MTN MoMo et Airtel Money'],
    ['rw', 'Ishyura na MTN MoMo na Airtel Money'],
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

  it('puts the Rwanda flag in the pill, before "Coming soon in Rwanda"', () => {
    const out = render('en');
    const pill = out.match(/<p[^>]*rounded-full[^>]*>[\s\S]*?<\/p>/)![0];
    expect(pill).toContain('data-flag="rw"');
    expect(pill.indexOf('data-flag="rw"')).toBeLessThan(pill.indexOf(en.hero.pill));
  });
});
