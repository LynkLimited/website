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

  it('the privacy notice says how to be removed: by email, linked (R79)', () => {
    // Daniel: "yes update privacy page". The mailbox itself comes from site.ts as {email}.
    for (const cat of [en, rw, fr]) {
      expect(cat.privacy.removal).toMatch(/<link>\{email\}<\/link>/);
      expect(cat.privacy.removal).not.toMatch(/publish|publierons|Tuzatangaza/i);
    }
  });

  it('en defines every namespace', () => {
    expect(Object.keys(en).sort()).toEqual(
      [
        'meta',
        'nav',
        'hero',
        'bento',
        'circles',
        'invest',
        'save',
        'goOut',
        'security',
        'socialProof',
        'faq',
        'marquee',
        'footer',
        'waitlist',
        'langSuggest',
        'privacy',
        'terms',
      ].sort(),
    );
  });
});
