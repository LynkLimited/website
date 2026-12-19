import { expect, it } from 'vitest';
import { formatRwf } from '@/lib/format';

// Node's ICU puts U+00A0 (no-break space) between the code and the number in en
// and fr; "RWF 12,000" below is written with that exact byte pair (c2 a0).
it('formats amounts as RWF with no decimals', () => {
  expect(formatRwf(12000, 'en')).toBe('RWF 12,000');
});

it('formats for fr and rw', () => {
  expect(formatRwf(12000, 'fr')).toMatch(/RWF/);
  expect(formatRwf(12000, 'fr')).toMatch(/12/);
  expect(formatRwf(12000, 'rw')).toMatch(/RWF/);
  expect(formatRwf(12000, 'rw')).toMatch(/12/);
});

it('rounds away fractions', () => {
  expect(formatRwf(1999.6, 'en')).toBe('RWF 2,000');
});
