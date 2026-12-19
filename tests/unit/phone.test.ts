import { expect, it } from 'vitest';
import { normalizeRwandaPhone } from '@/lib/waitlist/phone';

it.each(['788123456', '0788 123 456', '+250 788-123-456', '250788123456', ' 7 8 8 1 2 3 4 5 6 '])(
  'accepts %s',
  (s) =>
    expect(normalizeRwandaPhone(s)).toEqual({
      ok: true,
      national: '788123456',
      e164: '+250788123456',
    }),
);
it.each(['688123456', '78812345', '07881234567', '+256788123456', 'abc', '788abc123456'])(
  'rejects %s',
  (s) => expect(normalizeRwandaPhone(s)).toEqual({ ok: false, error: 'invalid' }),
);
it('flags empty input', () =>
  expect(normalizeRwandaPhone('  ')).toEqual({ ok: false, error: 'empty' }));

// iPhone Contacts reportedly wraps a copied number in U+202D … U+202C. These are invisible
// format characters (Unicode category Cf), so a valid paste must not fail for no visible reason.
const FORMAT_CHARS = [
  '\u200E',
  '\u200F',
  '\u202A',
  '\u202B',
  '\u202C',
  '\u202D',
  '\u202E',
  '\u2066',
  '\u2067',
  '\u2068',
  '\u2069',
  '\uFEFF',
];

it('normalises +250788123456 wrapped in U+202D…U+202C to +250788123456', () =>
  expect(normalizeRwandaPhone('\u202D+250788123456\u202C')).toEqual({
    ok: true,
    national: '788123456',
    e164: '+250788123456',
  }));

it.each(FORMAT_CHARS.map((c) => [c.codePointAt(0)!.toString(16).toUpperCase(), c]))(
  'ignores U+%s anywhere in the number',
  (_, c) =>
    expect(normalizeRwandaPhone(`${c}0788${c}123 456${c}`)).toEqual({
      ok: true,
      national: '788123456',
      e164: '+250788123456',
    }),
);

it('still judges what is left once the invisible characters are gone', () => {
  expect(normalizeRwandaPhone('\u202D688123456\u202C')).toEqual({ ok: false, error: 'invalid' });
  expect(normalizeRwandaPhone('\u202D+256788123456\u202C')).toEqual({
    ok: false,
    error: 'invalid',
  });
  expect(normalizeRwandaPhone('\u202D\u202C')).toEqual({ ok: false, error: 'empty' });
});
