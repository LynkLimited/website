import { readFileSync } from 'node:fs';
import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { WaitlistForm, waitlistTones } from '@/components/waitlist/WaitlistForm';
import type { WaitlistMode } from '@/lib/waitlist/config';
import { contrast, readRootTokens } from './helpers/color';
import en from '../../messages/en.json';

const esc = (text: string) => text.replace(/'/g, '&#x27;');
const live: WaitlistMode = { mode: 'live', endpoint: 'https://x/join' };
const render = (mode: WaitlistMode, source: 'hero' | 'final' = 'hero', tone?: 'dark') =>
  html(
    <NextIntlClientProvider locale="en" messages={en}>
      <WaitlistForm source={source} mode={mode} tone={tone} />
    </NextIntlClientProvider>,
  );

it('shows the not-connected notice only when disconnected', () => {
  expect(render({ mode: 'disconnected' })).toContain(esc(en.waitlist.disconnected));
  expect(render(live)).not.toContain(esc(en.waitlist.disconnected));
});
it('posts to the endpoint in live mode, and never uses GET', () => {
  const out = render(live);
  expect(out).toContain('action="https://x/join"');
  expect(out).toContain('method="post"');
  expect(out).not.toMatch(/method="get"/i);
});
it('has method post and no action when disconnected', () => {
  const out = render({ mode: 'disconnected' });
  expect(out).toContain('method="post"');
  expect(out).not.toContain('action=');
});
it('renders the fields, hidden values and a hidden honeypot', () => {
  const out = render(live, 'final');
  expect(out).toContain('id="waitlist-final"');
  expect(out).toContain('type="tel"');
  expect(out).toContain('inputMode="numeric"');
  expect(out).toContain('autoComplete="tel-national"');
  expect(out).toContain('name="dialCode" value="+250"');
  expect(out).toContain('name="source" value="final"');
  expect(out).toContain('name="locale" value="en"');
  expect(out).toMatch(/aria-hidden="true"[^>]*><input[^>]*tabindex="-1"[^>]*name="hp"/i);
  expect(out).toContain('href="/en/privacy/"');
});
it('never names the phone field when disconnected, so no build can post it', () => {
  const off = render({ mode: 'disconnected' });
  expect(off).not.toContain('name="phone"');
  expect(off).toContain('data-field="phone"');
  const on = render(live);
  expect(on).toContain('name="phone"');
  expect(on).toContain('data-field="phone"');
});
it('renders the no-JS confirmation only in the hero form', () => {
  expect(render(live, 'hero')).toContain('id="joined"');
  expect(render(live, 'final')).not.toContain('id="joined"');
});
it('keeps dark-tone text and errors at 4.5:1 on green-900', () => {
  const tokens = readRootTokens(readFileSync('src/styles/tokens.css', 'utf8'));
  const colour = (cls: string) => {
    const arbitrary = cls.match(/text-\[hsl\((\d+)_(\d+%)_(\d+%)\)\]/);
    if (arbitrary) return `${arbitrary[1]} ${arbitrary[2]} ${arbitrary[3]}`;
    return tokens[cls.replace('text-', '')] ?? '#ffffff';
  };
  for (const key of ['text', 'body', 'error'] as const) {
    expect(contrast(colour(waitlistTones.dark[key]), tokens['green-900'])).toBeGreaterThanOrEqual(
      4.5,
    );
  }
});
it('gives the light input a border of at least 3:1 against its fill and the page', () => {
  const tokens = readRootTokens(readFileSync('src/styles/tokens.css', 'utf8'));
  const border = tokens[waitlistTones.light.inputBorder.replace('border-', '')];
  expect(contrast(border, '#ffffff')).toBeGreaterThanOrEqual(3);
  expect(contrast(border, tokens.bg)).toBeGreaterThanOrEqual(3);
  expect(contrast(border, tokens['green-50'])).toBeGreaterThanOrEqual(3);
});
it('uses the danger token for light-tone errors', () => {
  expect(waitlistTones.light.error).toBe('text-danger');
});
