import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import rw from '../../messages/rw.json';
import fr from '../../messages/fr.json';

const flat = (o: object, p = ''): Record<string, string> =>
  Object.entries(o).reduce(
    (a, [k, v]) =>
      typeof v === 'object' ? { ...a, ...flat(v, `${p}${k}.`) } : { ...a, [`${p}${k}`]: String(v) },
    {},
  );
const vars = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();
const tags = (s: string) => [...s.matchAll(/<(\w+)>/g)].map((m) => m[1]).sort();

describe('message catalogues', () => {
  it.each([
    ['rw', rw],
    ['fr', fr],
  ])('%s has exactly the en keys, non-empty, same ICU variables', (_, cat) => {
    const e = flat(en);
    const c = flat(cat);
    expect(Object.keys(c).sort()).toEqual(Object.keys(e).sort());
    for (const k of Object.keys(e)) {
      expect(c[k].trim(), k).not.toBe('');
      expect(vars(c[k]), k).toEqual(vars(e[k]));
      expect(tags(c[k]), k).toEqual(tags(e[k]));
    }
  });

  it('the legal pages carry only their frame here; the documents live in content/legal (R84)', () => {
    // How to be removed (R79) is now the privacy notice's rights section: see legal.test.ts.
    for (const cat of [en, rw, fr]) {
      expect(cat.legal.updated).toContain('{date}');
      expect(Object.keys(cat.legal).sort()).toEqual(['contents', 'privacy', 'terms', 'updated']);
    }
    expect(fr.legal.updated).toBe('Dernière mise à jour\u00a0: {date}');
    expect([en.legal.privacy, en.legal.terms]).toEqual(['privacy notice', 'terms of use']);
  });

  it('Go out is now Tickets, in every language, with no trace of the old term (R81)', () => {
    // Daniel: "you understand what save is, you understand what invest is, but go out is just
    // what is go out".
    expect([en.nav.tickets, fr.nav.tickets, rw.nav.tickets]).toEqual([
      'Tickets',
      'Billets',
      'Amatike',
    ]);
    const old = { en: /\bgo(ing)? out\b/i, fr: /\bsort(ir|ez|ie|ies)\b/i, rw: /sohok/i };
    for (const [l, cat] of [
      ['en', en],
      ['fr', fr],
      ['rw', rw],
    ] as const) {
      for (const [k, v] of Object.entries(flat(cat))) expect(v, `${l} ${k}`).not.toMatch(old[l]);
    }
  });

  it('en defines every namespace', () => {
    expect(Object.keys(en).sort()).toEqual(
      [
        'meta',
        'nav',
        'hero',
        'bento',
        'hub',
        'circles',
        'invest',
        'save',
        'tickets',
        'security',
        'partnerList',
        'socialProof',
        'faq',
        'marquee',
        'footer',
        'waitlist',
        'langSuggest',
        'legal',
      ].sort(),
    );
  });
});
