import { readFileSync } from 'node:fs';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarqueeView } from '@/components/sections/Marquee';
import { marqueeBands, marqueeTones, type MarqueeCopy } from '@/components/sections/marquee-bands';
import { contrast, readRootTokens } from './helpers/color';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const copy = { en: en.marquee, rw: rw.marquee, fr: fr.marquee } as Record<
  'en' | 'rw' | 'fr',
  MarqueeCopy
>;
const labels = (l: 'en' | 'rw' | 'fr') => ({ pause: copy[l].pause, play: copy[l].play });

describe('marqueeBands', () => {
  it('says each action in all three languages, the page language first', () => {
    const { a } = marqueeBands('fr', copy);
    expect(a.map((i) => [i.text, i.lang])).toEqual([
      [fr.marquee.save, 'fr'],
      [en.marquee.save, 'en'],
      [rw.marquee.save, 'rw'],
      [fr.marquee.invest, 'fr'],
      [en.marquee.invest, 'en'],
      [rw.marquee.invest, 'rw'],
      [fr.marquee.goOut, 'fr'],
      [en.marquee.goOut, 'en'],
      [rw.marquee.goOut, 'rw'],
    ]);
  });

  it('says a word only once when it is the same in every language (Ikimina, +250)', () => {
    const { b } = marqueeBands('en', copy);
    expect(b.map((i) => i.text)).toEqual([
      en.marquee.builtIn,
      rw.marquee.builtIn,
      fr.marquee.builtIn,
      'Ikimina',
      en.marquee.comingSoon,
      rw.marquee.comingSoon,
      fr.marquee.comingSoon,
      '+250',
    ]);
  });

  it('keeps to phrases that are true today: no figures beyond +250, no partners, no claims', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const all = [...marqueeBands(l, copy).a, ...marqueeBands(l, copy).b].map((i) => i.text);
      expect(new Set(all).size).toBe(all.length);
      for (const t of all) {
        if (t !== '+250') expect(t).not.toMatch(/\d/);
        expect(t).not.toMatch(/MTN|Airtel|BK|Bralirwa|licen[cs]|bank|banque|banki|%/i);
      }
    }
  });
});

describe('MarqueeView', () => {
  const render = (l: 'en' | 'rw' | 'fr') =>
    html(<MarqueeView locale={l} bands={marqueeBands(l, copy)} labels={labels(l)} />);

  it('has two bands that move opposite ways', () => {
    const out = render('en');
    expect(out.match(/data-marquee-band=/g)).toHaveLength(2);
    expect(
      [...out.matchAll(/class="marquee-track[^"]*"[^>]*data-direction="(\w+)"/g)].map((m) => m[1]),
    ).toEqual(['left', 'right']);
  });

  it('gives assistive tech each list once: every copy after the first is hidden', () => {
    const out = render('en');
    const lists = [...out.matchAll(/<ul ([^>]*)>([\s\S]*?)<\/ul>/g)];
    // Per band: the list, then two hidden copies for the seamless loop.
    expect(lists).toHaveLength(6);
    const items = (inner: string) =>
      [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) =>
        m[1]
          .replace(/<svg[\s\S]*?<\/svg>/g, '')
          .replace(/<[^>]+>/g, '')
          .trim(),
      );
    for (const [first, ...copies] of [lists.slice(0, 3), lists.slice(3, 6)]) {
      expect(first[1]).toContain('role="list"');
      expect(first[1]).not.toContain('aria-hidden');
      for (const copyOf of copies) {
        expect(copyOf[1]).toContain('aria-hidden="true"');
        expect(items(copyOf[2])).toEqual(items(first[2]));
      }
    }
    expect(items(lists[3][2])).toEqual(marqueeBands('en', copy).b.map((i) => i.text));
    expect(items(lists[0][2])).toEqual(marqueeBands('en', copy).a.map((i) => i.text));
  });

  it('marks phrases in another language with their lang', () => {
    const out = render('en');
    expect(out).toContain(`<li lang="rw"`);
    expect(out).toContain(`<li lang="fr"`);
    // Phrases in the page language inherit it.
    expect(out).not.toContain(`<li lang="en"`);
  });

  it('renders the pause toggle hidden until scripts run, labelled in the page language', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const button = render(l).match(/<button[^>]*>/)![0];
      expect(button).toContain('type="button"');
      expect(button).toMatch(/\shidden=""/);
      expect(button).toContain(`aria-label="${copy[l].pause}"`);
    }
  });
});

describe('marquee colours', () => {
  const tokens = {
    ...readRootTokens(readFileSync('src/styles/tokens.css', 'utf8')),
    ...readRootTokens(readFileSync('src/styles/globals.css', 'utf8')),
  };
  const channels = (cls: string) => {
    const name = cls.replace(/^(?:bg|text)-/, '');
    if (name === 'white') return '#ffffff';
    const value = tokens[name];
    if (!value) throw new Error(`No token for ${cls}`);
    return value;
  };

  it.each(Object.entries(marqueeTones))('band %s keeps its text at 4.5:1 or more', (_, tone) => {
    expect(contrast(channels(tone.text), channels(tone.band))).toBeGreaterThanOrEqual(4.5);
  });

  it('uses at least one accent beyond the green scale, declared as a token in globals.css', () => {
    const globals = readRootTokens(readFileSync('src/styles/globals.css', 'utf8'));
    const accents = Object.values(marqueeTones)
      .map((t) => t.band.replace(/^bg-/, ''))
      .filter((n) => !n.startsWith('green-'));
    expect(accents.length).toBeGreaterThan(0);
    for (const n of accents) expect(globals[n]).toMatch(/^\d+ \d+% \d+%$/);
  });
});
