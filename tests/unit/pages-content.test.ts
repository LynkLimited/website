import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blog, POSTS } from '@/content/pages/blog';
import { POST_BODIES, readingMinutes } from '@/content/pages/posts';
import { press, RELEASES } from '@/content/pages/press';
import { COLOURS, FILES, pressKit } from '@/content/pages/press-kit';
import { routing } from '@/i18n/routing';

/** Every string in an object, with its path, so no locale leaves one empty. */
const strings = (o: unknown, p = ''): [string, string][] =>
  typeof o === 'string'
    ? [[p, o]]
    : Array.isArray(o)
      ? o.flatMap((v, i) => strings(v, `${p}[${i}]`))
      : o && typeof o === 'object'
        ? Object.entries(o).flatMap(([k, v]) => strings(v, `${p}.${k}`))
        : [];
const shape = (o: unknown) => strings(o).map(([p]) => p);
const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe.each([
  ['blog', blog],
  ['press', press],
  ['press kit', pressKit],
] as const)('%s copy', (_, pages) => {
  it('has the same shape and link tokens in every language, nothing empty', () => {
    const en = strings(pages.en);
    for (const locale of routing.locales) {
      const here = strings(pages[locale]);
      expect(here.map(([p]) => p)).toEqual(shape(pages.en));
      here.forEach(([path, text], i) => {
        expect(text.trim(), `${locale}${path}`).not.toBe('');
        expect(tokens(text), `${locale}${path}`).toEqual(tokens(en[i][1]));
      });
    }
  });
});

describe('dates and order', () => {
  it.each([
    ['posts', POSTS.map((p) => p.date)],
    ['releases', RELEASES.map((r) => r.date)],
  ])('%s run newest first, in ISO form', (_, dates) => {
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('press kit', () => {
  it('states each colour in the HEX and HSL the site paints it in (tokens.css)', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    for (const c of COLOURS) {
      const [h, s, l] = css
        .match(new RegExp(`--${c.token}:\\s*(\\d+) (\\d+)% (\\d+)%;`))!
        .slice(1)
        .map(Number);
      expect(c.hsl).toBe(`hsl(${h} ${s}% ${l}%)`);
      const k = (n: number) => (n + h / 30) % 12;
      const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
      const f = (n: number) => l / 100 - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
      const hex = [f(0), f(8), f(4)]
        .map((v) =>
          Math.round(v * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
      expect(c.hex).toBe(`#${hex.toUpperCase()}`);
    }
  });

  it('lists files that exist, with the format and size they really have', () => {
    for (const f of FILES) {
      const body = readFileSync(`public${f.href}`);
      expect(f.format).toBe(f.href.endsWith('.png') ? 'PNG' : 'SVG');
      if (f.format === 'PNG') {
        // A PNG's width and height sit at bytes 16 to 24.
        expect([body.readUInt32BE(16), body.readUInt32BE(20)]).toEqual([f.width, f.height]);
      } else {
        expect(body.toString('utf8')).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      }
    }
  });
});

describe('blog posts (R97)', () => {
  it.each(POSTS.map((p) => p.id))(
    '%s reads the same in every language: blocks, link tokens, nothing empty',
    (id) => {
      const { body, amounts } = POST_BODIES[id];
      const en = strings(body.en);
      for (const locale of routing.locales) {
        const here = strings(body[locale]);
        expect(here.map(([p]) => p)).toEqual(shape(body.en));
        here.forEach(([path, text], i) => {
          expect(text.trim(), `${locale}${path}`).not.toBe('');
          expect(tokens(text), `${locale}${path}`).toEqual(tokens(en[i][1]));
          // Every {amount} is one the post defines, formatted per language when shown.
          for (const t of tokens(text)) expect(Object.keys(amounts)).toContain(t);
        });
      }
    },
  );

  it.each(POSTS.map((p) => p.id))('%s opens with a paragraph and has sections', (id) => {
    const { body } = POST_BODIES[id];
    for (const locale of routing.locales) {
      expect(Object.keys(body[locale][0])).toEqual(['p']);
      expect(body[locale].filter((b) => 'h' in b).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('the sums the posts state add up', () => {
    const save = POST_BODIES['weekly-saving'].amounts;
    expect(save.weekly * 52).toBe(save.year);
    expect(save.goal / 25).toBe(save.perWeek);
    expect(save.rounded).toBeGreaterThan(save.price);
    const tickets = POST_BODIES['split-tickets'].amounts;
    expect(tickets.ticket / 8).toBe(tickets.perWeek);
  });

  it('reading time is words at 200 a minute, rounded up, at least one', () => {
    expect(readingMinutes([{ p: 'one' }])).toBe(1);
    expect(readingMinutes([{ h: 'two words' }, { p: 'word '.repeat(398) }])).toBe(2);
    expect(readingMinutes([{ list: ['a b'] }, { steps: ['c '.repeat(400)] }])).toBe(3);
  });
});
