import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Hub } from '@/components/sections/Hub';
import { claims, type ClaimFlags } from '@/content/claims';
import en from '../../messages/en.json';

const render = (flags: ClaimFlags) =>
  html(
    <NextIntlClientProvider locale="en" messages={en} timeZone="Africa/Kigali">
      <Hub flags={flags} />
    </NextIntlClientProvider>,
  );
const NAMES = ['MTN MoMo', 'Airtel Money', 'Bank of Kigali', 'MO Capital', 'RNIT', 'Ticqet'];

it('with partnerLogos on, shows every partner by its logo, its name in the alt text (R98)', () => {
  const out = render({ ...claims, partnerLogos: true });
  for (const name of NAMES) expect(out).toContain(`alt="${name}"`);
  expect(out).not.toContain('data-partner-name');
  // The centre is the mark alone: no "lynk" written.
  expect(out.match(/data-hub-centre[\s\S]*?<\/svg>([\s\S]*?)<ul/)?.[1]).not.toMatch(/lynk/i);
});

it('with partnerLogos off, falls back to written names and only the MTN and Airtel marks', () => {
  const out = render({ ...claims, partnerLogos: false });
  const names = [...out.matchAll(/data-partner-name=""[^>]*>([^<]+)</g)].map((m) => m[1]);
  expect(names).toEqual(NAMES);
  const srcs = [...out.matchAll(/<img[^>]*?src="([^"]+)"/g)].map((m) => m[1]);
  expect(srcs).toEqual(['/brands/mtn-momo.png', '/brands/airtel-money.png']);
  // The names are said in words, so those marks are decoration.
  expect(out).not.toMatch(/<img[^>]*alt="[^"]+"/);
});
