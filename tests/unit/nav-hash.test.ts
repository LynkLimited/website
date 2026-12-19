import { describe, expect, it } from 'vitest';
import { FOOTER_ITEMS, NAV_ITEMS, SECTION_IDS, pageInfo, safeHash } from '@/components/nav/items';

describe('safeHash', () => {
  it.each(SECTION_IDS)('keeps #%s', (id) => {
    expect(safeHash(`#${id}`)).toBe(`#${id}`);
  });
  it.each([
    '',
    '#',
    '#unknown',
    '#SAVE',
    '#save ',
    '#save?x=1',
    '#save/../x',
    '#<img src=x onerror=alert(1)>',
    '#javascript:alert(1)',
    'save',
    '##save',
    // The final CTA section is gone (R52): its fragment is no longer a section of the page.
    '#join',
  ])('drops %j', (hash) => {
    expect(safeHash(hash)).toBe('');
  });
});

describe('pageInfo', () => {
  it.each([
    ['/en/', 'en', '', true],
    ['/en', 'en', '', true],
    ['/en/privacy/', 'en', 'privacy/', false],
    ['/rw/terms', 'rw', 'terms/', false],
    ['/en/other/', 'en', '', false],
    ['/en/privacy/../x/', 'en', '', false],
    ['/fr/privacy/', 'en', '', false],
    ['', 'en', '', false],
    [null, 'en', '', false],
  ])('%j in %s -> suffix %j, home %s', (path, locale, suffix, isHome) => {
    expect(pageInfo(path, locale)).toEqual({ suffix, isHome });
  });
});

describe('section lists', () => {
  it('no longer lists the removed final CTA', () => {
    expect(SECTION_IDS).not.toContain('join');
  });
  it("gives the footer the nav's sections first, then the rest of the page, all real ids", () => {
    expect(FOOTER_ITEMS.slice(0, NAV_ITEMS.length)).toEqual([...NAV_ITEMS]);
    expect(FOOTER_ITEMS).toEqual([...NAV_ITEMS, 'how-it-works', 'faq']);
    for (const id of FOOTER_ITEMS) expect(SECTION_IDS).toContain(id);
  });
});
