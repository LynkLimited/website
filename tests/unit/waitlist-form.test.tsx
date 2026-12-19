import { readFileSync } from 'node:fs';
import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { phoneCard, WaitlistForm, waitlistTones } from '@/components/waitlist/WaitlistForm';
import type { WaitlistMode } from '@/lib/waitlist/config';
import { contrast, readRootTokens } from './helpers/color';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const live: WaitlistMode = { mode: 'live', endpoint: 'https://x/join' };
const render = (mode: WaitlistMode, source: 'hero' | 'final' = 'hero', tone?: 'dark') =>
  html(
    <NextIntlClientProvider locale="en" messages={en}>
      <WaitlistForm source={source} mode={mode} tone={tone} />
    </NextIntlClientProvider>,
  );

/** What a reader sees: the markup without its tags. */
const text = (markup: string) =>
  markup
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

it('says exactly the same in both modes: no preview notice (R57)', () => {
  expect(text(render({ mode: 'disconnected' }))).toBe(text(render(live)));
  for (const catalogue of [en, rw, fr])
    expect(catalogue.waitlist).not.toHaveProperty('disconnected');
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
/** Bare HSL channels (or hex) for a utility class: a token name or an arbitrary `[hsl(h_s%_l%)]`. */
function colourOf(cls: string, tokens: Record<string, string>) {
  const arbitrary = cls.match(/\[hsl\((\d+)_(\d+%)_(\d+%)\)\]$/);
  if (arbitrary) return `${arbitrary[1]} ${arbitrary[2]} ${arbitrary[3]}`;
  const name = cls.replace(/^(?:[\w-]+:)*(?:bg|border|text)-/, '');
  if (name === 'white') return '#ffffff';
  const token = tokens[name];
  if (!token) throw new Error(`No colour for ${cls}`);
  return token;
}
const rootTokens = () => readRootTokens(readFileSync('src/styles/tokens.css', 'utf8'));

it('gives the light card a boundary of at least 3:1 against every light page it sits on', () => {
  const tokens = rootTokens();
  const border = colourOf(phoneCard.border, tokens);
  for (const page of ['#ffffff', tokens.bg, tokens.surface, tokens['green-50']]) {
    expect(contrast(border, page)).toBeGreaterThanOrEqual(3);
  }
  // The error border must mark the boundary at least as clearly.
  for (const page of ['#ffffff', tokens.bg, tokens['green-50']]) {
    expect(contrast(colourOf(phoneCard.errorBorder, tokens), page)).toBeGreaterThanOrEqual(3);
  }
});
it('keeps the card light on green-900, with its fill as a 3:1 boundary', () => {
  const tokens = rootTokens();
  expect(contrast(colourOf(phoneCard.fill, tokens), tokens['green-900'])).toBeGreaterThanOrEqual(3);
});
it('keeps every text on the card at 4.5:1: label, country, numerals, placeholder and chip', () => {
  const tokens = rootTokens();
  const fill = colourOf(phoneCard.fill, tokens);
  for (const key of ['label', 'country', 'value', 'placeholder'] as const) {
    expect(contrast(colourOf(phoneCard[key], tokens), fill), key).toBeGreaterThanOrEqual(4.5);
  }
  expect(
    contrast(colourOf(phoneCard.chipText, tokens), colourOf(phoneCard.chipFill, tokens)),
  ).toBeGreaterThanOrEqual(4.5);
});
it('labels the field plainly; Rwanda is said once, on the right (Daniel)', () => {
  const labels = {
    en: en.waitlist.phoneLabel,
    rw: rw.waitlist.phoneLabel,
    fr: fr.waitlist.phoneLabel,
  };
  expect(labels).toEqual({
    en: 'Phone number',
    rw: 'Nimero ya telefone',
    fr: 'Numéro de téléphone',
  });
  for (const label of Object.values(labels)) expect(label).not.toMatch(/rwand/i);
});
it('builds the phone field as a card in both tones, with light-tone contents', () => {
  for (const tone of [undefined, 'dark'] as const) {
    const out = render(live, 'hero', tone);
    const card = out.match(/<div[^>]*data-phone-card[^>]*>[\s\S]*?<input[^>]*>/)?.[0] ?? '';
    expect(card, tone).toContain(phoneCard.fill);
    expect(card).toContain(phoneCard.border);
    // The visible label stays the real label, in the card's own (light) colours.
    const label = card.match(/<label[^>]*for="waitlist-hero-phone"[^>]*>([^<]*)<\/label>/);
    expect(label?.[1]).toBe(en.waitlist.phoneLabel);
    expect(label?.[0]).toContain(phoneCard.label);
    expect(label?.[0]).not.toContain('text-green-50');
    // The country name is decoration: the +250 chip, the field's description, already says it.
    expect(card).toMatch(new RegExp(`<span aria-hidden="true"[^>]*>${en.waitlist.country}</span>`));
    // A static chip: flag and +250, no button, no chevron.
    const chip = card.match(/<span id="waitlist-hero-prefix"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '';
    expect(chip).toMatch(
      /<svg[^>]*data-flag="rw"[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*data-flag="rw"/,
    );
    expect(chip.replace(/<svg[\s\S]*<\/svg>/, '')).toBe('+250');
    expect(card).not.toMatch(/<button|<select|chevron|caret/i);
    // The input: large tabular numerals, the grouped placeholder.
    const input = card.match(/<input[^>]*>/)![0];
    expect(input).toContain('placeholder="788 123 456"');
    expect(input).toContain('tabular-nums');
    expect(input).toContain(phoneCard.value);
    expect(input).toContain(phoneCard.placeholder);
  }
});
it('uses the danger token for light-tone errors', () => {
  expect(waitlistTones.light.error).toBe('text-danger');
});
