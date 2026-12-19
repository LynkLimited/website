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
