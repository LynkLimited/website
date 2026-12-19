import { expect, it } from 'vitest';
import { assertWaitlistEnv, resolveWaitlistMode } from '@/lib/waitlist/config';

it('throws in production without an endpoint, unless previewing', () => {
  expect(() => assertWaitlistEnv({ nodeEnv: 'production' })).toThrow(
    /NEXT_PUBLIC_WAITLIST_ENDPOINT/,
  );
  expect(() => assertWaitlistEnv({ nodeEnv: 'production', preview: '1' })).not.toThrow();
  expect(() => assertWaitlistEnv({ nodeEnv: 'development' })).not.toThrow();
});
it('throws in production for an endpoint that is not https', () => {
  expect(() => assertWaitlistEnv({ nodeEnv: 'production', endpoint: 'http://x/join' })).toThrow(
    /NEXT_PUBLIC_WAITLIST_ENDPOINT/,
  );
  expect(() =>
    assertWaitlistEnv({ nodeEnv: 'production', endpoint: 'https://x/join' }),
  ).not.toThrow();
});
it('is disconnected without an endpoint and live for https only', () => {
  expect(resolveWaitlistMode({ nodeEnv: 'development' })).toEqual({ mode: 'disconnected' });
  expect(resolveWaitlistMode({ endpoint: 'https://x/join' })).toEqual({
    mode: 'live',
    endpoint: 'https://x/join',
  });
});
it.each([
  'http://x/join',
  'javascript:alert(1)',
  'not a url',
  '',
  '//x/join',
  'https:x/join',
  'https://u:p@x/join',
])('treats %s as disconnected', (endpoint) =>
  expect(resolveWaitlistMode({ endpoint })).toEqual({ mode: 'disconnected' }),
);
it.each(['https:x/join', 'https://u:p@x/join'])('throws in production for %s', (endpoint) => {
  expect(() => assertWaitlistEnv({ nodeEnv: 'production', endpoint })).toThrow(
    /NEXT_PUBLIC_WAITLIST_ENDPOINT/,
  );
});
