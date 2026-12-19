import { existsSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarqueeView } from '@/components/sections/Marquee';
import {
  examplePositions,
  marqueeGroups,
  marqueeTone,
  stockTone,
  type MarqueeCopy,
} from '@/components/sections/marquee-bands';
import { formatChange, formatRwf } from '@/lib/format';
import { contrast, readRootTokens } from './helpers/color';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const copy = { en: en.marquee, rw: rw.marquee, fr: fr.marquee } as Record<
  'en' | 'rw' | 'fr',
  MarqueeCopy
>;
const labels = (l: 'en' | 'rw' | 'fr') => ({ pause: copy[l].pause, play: copy[l].play });
const phrases = (l: 'en' | 'rw' | 'fr') => marqueeGroups(l, copy).flatMap((g) => g.phrases);

describe('marqueeGroups', () => {
  it('runs the groups in order, each phrase in all three languages, the page language first', () => {
    const groups = marqueeGroups('fr', copy);
    expect(groups.map((g) => g.key)).toEqual([
      'save',
      'invest',
      'goOut',
      'builtIn',
      'ikimina',
      'comingSoon',
      'phone',
    ]);
    expect(groups[0].phrases.map((i) => [i.text, i.lang])).toEqual([
      [fr.marquee.save, 'fr'],
      [en.marquee.save, 'en'],
      [rw.marquee.save, 'rw'],
    ]);
  });

  it('says a word only once when it is the same in every language (Ikimina, +250)', () => {
    const groups = marqueeGroups('en', copy);
    expect(groups.find((g) => g.key === 'ikimina')!.phrases.map((i) => i.text)).toEqual([
      'Ikimina',
    ]);
    expect(groups.find((g) => g.key === 'phone')!.phrases.map((i) => i.text)).toEqual(['+250']);
    expect(phrases('en')).toHaveLength(17);
  });

  it('keeps the phrases to what is true today: no figures beyond +250, no partners, no claims', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const all = phrases(l).map((i) => i.text);
      expect(new Set(all).size).toBe(all.length);
      for (const t of all) {
        if (t !== '+250') expect(t).not.toMatch(/\d/);
        expect(t).not.toMatch(/MTN|Airtel|BK|Bralirwa|licen[cs]|bank|banque|banki|%/i);
      }
    }
  });
});

describe('example positions', () => {
  it('lists the five Rwandan companies on the RSE, with their tickers and real prices', () => {
    // Daniel (R64): real logos, real prices; only the moves are made up. Prices: RSE board,
    // 18 December 2026.
    expect(examplePositions.map((p) => [p.name, p.ticker, p.price])).toEqual([
      ['BK Group', 'BOK', 730],
      ['MTN Rwanda', 'MTNR', 218],
      ['Bralirwa', 'BLR', 583],
      ['I&M Bank Rwanda', 'IMR', 127],
      ['Cimerwa', 'CMR', 168],
    ]);
    for (const p of examplePositions) expect(Math.abs(p.change)).toBeLessThan(0.05);
  });

  it("shows each company's own logo, a file the site serves, with its real size", () => {
    for (const p of examplePositions) {
      expect(p.logo.src).toMatch(/^\/brands\/rse-[a-z]+\.png$/);
      expect(existsSync(`public${p.logo.src}`), p.logo.src).toBe(true);
      const png = readFileSync(`public${p.logo.src}`);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([p.logo.width, p.logo.height]);
    }
  });

  it('includes a fall, so the strip never reads as a promise that shares only rise', () => {
    expect(examplePositions.some((p) => p.change < 0)).toBe(true);
    expect(examplePositions.some((p) => p.change > 0)).toBe(true);
  });

  it('formats a change with its sign, one decimal and a true minus, in the page language', () => {
    expect(formatChange(0.024, 'en')).toBe('+2.4%');
    expect(formatChange(-0.006, 'en')).toBe('−0.6%');
    expect(formatChange(0.024, 'fr')).toMatch(/^\+2,4\s?%$/u);
    expect(formatChange(-0.006, 'fr')).toMatch(/^−0,6\s?%$/u);
  });
});

describe('MarqueeView', () => {
  const render = (l: 'en' | 'rw' | 'fr') =>
    html(
      <MarqueeView locale={l} groups={marqueeGroups(l, copy)} copy={copy[l]} labels={labels(l)} />,
    );
  const lists = (out: string) => [...out.matchAll(/<ul ([^>]*)>([\s\S]*?)<\/ul>/g)];
  const itemText = (inner: string) =>
    [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) =>
      m[1]
        .replace(/<svg[\s\S]*?<\/svg>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim(),
    );

  it('is one band, moving left (Daniel: two was a bit much)', () => {
    const out = render('en');
    expect(out.match(/data-marquee-band=/g)).toHaveLength(1);
    expect(
      [...out.matchAll(/class="marquee-track[^"]*"[^>]*data-direction="(\w+)"/g)].map((m) => m[1]),
    ).toEqual(['left']);
  });

  it('gives assistive tech the list once: the copies that make the loop are hidden', () => {
    const out = render('en');
    const [first, ...copies] = lists(out);
    expect(copies).toHaveLength(2);
    expect(first[1]).toContain('role="list"');
    expect(first[1]).not.toContain('aria-hidden');
    for (const c of copies) {
      expect(c[1]).toContain('aria-hidden="true"');
      expect(itemText(c[2])).toEqual(itemText(first[2]));
    }
    // Every phrase, in order, plus the one example-positions item.
    expect(itemText(first[2]).filter((t) => !t.startsWith(copy.en.example))).toEqual(
      phrases('en').map((i) => i.text),
    );
  });

  it('marks phrases in another language with their lang', () => {
    const out = render('en');
    expect(out).toContain(`<li lang="rw"`);
    expect(out).toContain(`<li lang="fr"`);
    expect(out).not.toContain(`<li lang="en"`);
  });

  it('opens every group with an icon and closes it with a pattern tile, both decorative', () => {
    const first = lists(render('en'))[0][2];
    const icons = [...first.matchAll(/<span[^>]*data-marquee-icon="(\w+)"[^>]*>/g)];
    expect(icons.map((m) => m[1])).toEqual(marqueeGroups('en', copy).map((g) => g.key));
    for (const m of icons) expect(m[0]).toContain('aria-hidden="true"');
    const patterns = [...first.matchAll(/<span[^>]*data-marquee-pattern="(\w+)"[^>]*>/g)];
    expect(patterns).toHaveLength(7);
    for (const m of patterns) expect(m[0]).toContain('aria-hidden="true"');
    // Varied, not one motif stamped seven times.
    expect(new Set(patterns.map((m) => m[1])).size).toBeGreaterThanOrEqual(3);
  });

  it('shows the example positions right after Invest, tagged Example in the page language', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const items = itemText(lists(render(l))[0][2]);
      const at = items.findIndex((t) => t.startsWith(copy[l].example));
      const lastInvest = items.lastIndexOf(
        marqueeGroups(l, copy)
          .find((g) => g.key === 'invest')!
          .phrases.at(-1)!.text,
      );
      expect(at).toBe(lastInvest + 1);
      // itemText collapses whitespace, French's narrow no-break space before % included.
      const flat = (v: string) => v.replace(/\s+/gu, ' ');
      for (const p of examplePositions) {
        expect(items[at]).toContain(p.ticker);
        // The full name, for screen readers: the ticker alone is cryptic.
        expect(items[at]).toContain(p.name);
        expect(items[at]).toContain(flat(formatRwf(p.price, l)));
        expect(items[at]).toContain(flat(formatChange(p.change, l)));
      }
    }
  });

  it('marks each move up or down by sign and arrow as well as colour', () => {
    const out = render('en');
    const trends = [...out.matchAll(/data-trend="(up|down)"/g)].map((m) => m[1]);
    expect(trends.slice(0, examplePositions.length)).toEqual(
      examplePositions.map((p) => (p.change < 0 ? 'down' : 'up')),
    );
  });

  it('sets each logo beside its ticker, decorative: the name is already in the text', () => {
    const first = lists(render('en'))[0][2];
    const imgs = [...first.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
    expect(imgs.map((i) => i.match(/src="([^"]+)"/)![1])).toEqual(
      examplePositions.map((p) => p.logo.src),
    );
    for (const i of imgs) expect(i).toContain('alt=""');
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

  it('keeps the band text at 4.5:1 or more', () => {
    expect(contrast(channels(marqueeTone.text), channels(marqueeTone.band))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it('keeps every piece of the positions pill at 4.5:1 or more', () => {
    for (const fg of [stockTone.name, stockTone.price, stockTone.up, stockTone.down]) {
      expect(contrast(channels(fg), channels(stockTone.pill)), fg).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(channels(stockTone.tagText), channels(stockTone.tag))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it('uses accents beyond the green scale, declared as tokens in globals.css', () => {
    const globals = readRootTokens(readFileSync('src/styles/globals.css', 'utf8'));
    for (const n of ['sun', 'coral']) expect(globals[n]).toMatch(/^\d+ \d+% \d+%$/);
    expect(marqueeTone.band).toBe('bg-sun');
    expect(stockTone.down).toBe('text-coral');
  });
});
