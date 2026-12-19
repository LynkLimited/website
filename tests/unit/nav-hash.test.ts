import { describe, expect, it } from 'vitest';
import { SECTION_IDS, safeHash } from '@/components/nav/items';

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
