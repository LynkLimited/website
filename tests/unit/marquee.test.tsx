import { existsSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarqueeView } from '@/components/sections/Marquee';
import {
  positions,
  pricesDate,
  marqueeGroups,
  marqueeTone,
  stockTone,
  type MarqueeCopy,
} from '@/components/sections/marquee-bands';
import { formatChange, formatDayMonth, formatRwf } from '@/lib/format';
import shipped from '../../src/content/rse-prices.json';
import { kigaliDate } from '../../scripts/rse-prices.mjs';
import { contrast, readRootTokens } from './helpers/color';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const copy = { en: en.marquee, rw: rw.marquee, fr: fr.marquee } as Record<
  'en' | 'rw' | 'fr',
  MarqueeCopy
>;
const labels = (l: 'en' | 'rw' | 'fr') => ({ pause: copy[l].pause, play: copy[l].play });
const phrases = (l: 'en' | 'rw' | 'fr') => marqueeGroups(copy[l]).map((g) => g.text);
/** The positions' tag: the RSE and the day its prices closed, in the page language. */
const tag = (l: 'en' | 'rw' | 'fr') =>
  copy[l].prices.replace('{date}', formatDayMonth(pricesDate, l));

describe('marqueeGroups', () => {
  it('runs the groups in order, each said once, in the page language only (R80)', () => {
    // Daniel: "if the current selected language is English, show only English".
    const groups = marqueeGroups(copy.fr);
    expect(groups.map((g) => g.key)).toEqual([
      'save',
      'invest',
      'tickets',
      'builtIn',
      'ikimina',
      'comingSoon',
    ]);
    for (const l of ['en', 'rw', 'fr'] as const) {
      expect(marqueeGroups(copy[l]).map((g) => [g.key, g.text])).toEqual(
        groups.map((g) => [g.key, copy[l][g.key]]),
      );
    }
    expect(phrases('en')).toHaveLength(6);
  });

  it('keeps the phrases to what is true today: no figures, no partners, no claims', () => {
    // R106, Daniel: "hide ... the number in the marquee": the +250 phrase is gone.
    for (const l of ['en', 'rw', 'fr'] as const) {
      const all = phrases(l);
      expect(new Set(all).size).toBe(all.length);
      for (const t of all) {
        expect(t).not.toMatch(/\d/);
        expect(t).not.toMatch(/MTN|Airtel|BK|Bralirwa|licen[cs]|bank|banque|banki|%/i);
      }
    }
  });
});

describe('positions', () => {
  it('lists the five Rwandan companies on the RSE, with the RSE’s own close and move (R107)', () => {
    // Daniel: "is there an institution you can call that gets you the real stock prices of those
    // companies? if yes, tie it". The deploy reads them from the RSE each weekday afternoon.
    expect(positions.map((p) => [p.name, p.ticker])).toEqual([
      ['BK Group', 'BOK'],
      ['MTN Rwanda', 'MTNR'],
      ['Bralirwa', 'BLR'],
      ['I&M Bank Rwanda', 'IMR'],
      ['Cimerwa', 'CMR'],
    ]);
    for (const p of positions) {
      const rse = shipped.prices[p.ticker];
      expect(p.price).toBe(rse.close);
      expect(p.change).toBeCloseTo(rse.close / rse.previous - 1, 12);
    }
    expect(pricesDate).toBe(kigaliDate(shipped.updated));
  });

  it('calls a move up, down or flat: a price that did not move is not a gain', () => {
    for (const p of positions) {
      expect(p.trend).toBe(p.change > 0 ? 'up' : p.change < 0 ? 'down' : 'flat');
    }
  });

  it("shows each company's own logo, a file the site serves, with its real size", () => {
    for (const p of positions) {
      expect(p.logo.src).toMatch(/^\/brands\/rse-[a-z]+\.png$/);
      expect(existsSync(`public${p.logo.src}`), p.logo.src).toBe(true);
      const png = readFileSync(`public${p.logo.src}`);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([p.logo.width, p.logo.height]);
    }
  });

  it('formats a change with its sign, one decimal and a true minus, in the page language', () => {
    expect(formatChange(0.024, 'en')).toBe('+2.4%');
    expect(formatChange(-0.006, 'en')).toBe('−0.6%');
    expect(formatChange(0, 'en')).toBe('0.0%');
    expect(formatChange(0.024, 'fr')).toMatch(/^\+2,4\s?%$/u);
    expect(formatChange(-0.006, 'fr')).toMatch(/^−0,6\s?%$/u);
  });

  it('dates the prices day and month, in the page language', () => {
    expect(formatDayMonth('2026-12-18', 'en')).toBe('18 December');
    expect(formatDayMonth('2026-12-18', 'fr')).toBe('18 décembre');
    expect(formatDayMonth('2026-12-18', 'rw')).toBe('18 Ukuboza');
    expect(tag('en')).toBe(`RSE close, ${formatDayMonth(pricesDate, 'en')}`);
  });
});

describe('MarqueeView', () => {
  const render = (l: 'en' | 'rw' | 'fr') =>
    html(
      <MarqueeView locale={l} groups={marqueeGroups(copy[l])} copy={copy[l]} labels={labels(l)} />,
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
    // Every phrase, in order, plus the one positions item.
    expect(itemText(first[2]).filter((t) => !t.startsWith(tag('en')))).toEqual(phrases('en'));
  });

  it('says nothing in the other two languages, so no phrase needs its own lang (R80)', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const out = render(l);
      expect(out).not.toMatch(/<li[^>]* lang=/);
      for (const other of (['en', 'rw', 'fr'] as const).filter((o) => o !== l)) {
        for (const key of ['save', 'invest', 'tickets', 'builtIn', 'comingSoon'] as const) {
          if (copy[other][key] !== copy[l][key]) expect(out).not.toContain(`>${copy[other][key]}<`);
        }
      }
    }
  });

  it('opens every group with an icon and closes it with a pattern tile, both decorative', () => {
    const first = lists(render('en'))[0][2];
    const icons = [...first.matchAll(/<span[^>]*data-marquee-icon="(\w+)"[^>]*>/g)];
    expect(icons.map((m) => m[1])).toEqual(marqueeGroups(copy.en).map((g) => g.key));
    for (const m of icons) expect(m[0]).toContain('aria-hidden="true"');
    const patterns = [...first.matchAll(/<span[^>]*data-marquee-pattern="(\w+)"[^>]*>/g)];
    expect(patterns).toHaveLength(6);
    for (const m of patterns) expect(m[0]).toContain('aria-hidden="true"');
    // Varied, not one motif stamped seven times.
    expect(new Set(patterns.map((m) => m[1])).size).toBeGreaterThanOrEqual(3);
  });

  it('shows the positions right after Invest, tagged with the RSE and their day', () => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      const items = itemText(lists(render(l))[0][2]);
      const at = items.findIndex((t) => t.startsWith(tag(l)));
      const lastInvest = items.lastIndexOf(
        marqueeGroups(copy[l]).find((g) => g.key === 'invest')!.text,
      );
      expect(at).toBe(lastInvest + 1);
      // itemText collapses whitespace, French's narrow no-break space before % included.
      const flat = (v: string) => v.replace(/\s+/gu, ' ');
      for (const p of positions) {
        expect(items[at]).toContain(p.ticker);
        // The full name, for screen readers: the ticker alone is cryptic.
        expect(items[at]).toContain(p.name);
        expect(items[at]).toContain(flat(formatRwf(p.price, l)));
        expect(items[at]).toContain(flat(formatChange(p.change, l)));
      }
    }
  });

  it('marks each move up, down or flat by sign and arrow as well as colour', () => {
    const out = render('en');
    const trends = [...out.matchAll(/data-trend="(up|down|flat)"/g)].map((m) => m[1]);
    expect(trends.slice(0, positions.length)).toEqual(positions.map((p) => p.trend));
  });

  it('sets each logo beside its ticker, decorative: the name is already in the text', () => {
    const first = lists(render('en'))[0][2];
    const imgs = [...first.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
    expect(imgs.map((i) => i.match(/src="([^"]+)"/)![1])).toEqual(positions.map((p) => p.logo.src));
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
