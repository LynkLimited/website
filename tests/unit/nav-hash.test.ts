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
    // How it works is gone too (R77, Daniel: "We don't need that section").
    '#how-it-works',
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
    ['/en/blog/', 'en', 'blog/', false],
    ['/rw/press', 'rw', 'press/', false],
    ['/fr/press-kit/', 'fr', 'press-kit/', false],
    ['/en/press-kit/x/', 'en', '', false],
    ['/fr/blog/ikimina/', 'fr', 'blog/ikimina/', false],
    ['/rw/blog/split-tickets', 'rw', 'blog/split-tickets/', false],
    ['/en/blog/not-a-post/', 'en', '', false],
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
  it('no longer lists the removed final CTA, nor How it works (R77)', () => {
    expect(SECTION_IDS).not.toContain('join');
    expect(SECTION_IDS).not.toContain('how-it-works');
    // R99: the Partners list, after Security, so a language switch can keep #partners. It took
    // the id when the hub diagram that had it was removed (R101).
    expect(SECTION_IDS.indexOf('partners')).toBe(SECTION_IDS.indexOf('security') + 1);
    expect(SECTION_IDS).not.toContain('our-partners');
  });
  it("gives the footer the nav's sections first, then the rest of the page, all real ids", () => {
    expect(FOOTER_ITEMS.slice(0, NAV_ITEMS.length)).toEqual([...NAV_ITEMS]);
    expect(FOOTER_ITEMS).toEqual([...NAV_ITEMS, 'faq']);
    for (const id of FOOTER_ITEMS) expect(SECTION_IDS).toContain(id);
  });
});
