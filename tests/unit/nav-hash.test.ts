import { describe, expect, it } from 'vitest';
import { SECTION_IDS, pageInfo, safeHash } from '@/components/nav/items';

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
