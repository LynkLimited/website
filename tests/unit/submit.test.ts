import { expect, it } from 'vitest';
import { submitWaitlist, type WaitlistPayload } from '@/lib/waitlist/submit';

const url = 'https://x/join';
const payload: WaitlistPayload = {
  phone: '+250788123456',
  consent: true,
  locale: 'en',
  source: 'hero',
  hp: '',
  elapsedMs: 4000,
};
const reply = (body: string, status: number) => async () => new Response(body, { status });

it.each([
  [201, '{"status":"joined"}', 'joined'],
  [201, 'not json', 'joined'],
  [200, '{"status":"already_joined"}', 'already_joined'],
  [200, '{"status":"joined"}', 'error'],
  [200, 'not json', 'error'],
  [422, '{"error":"invalid_phone"}', 'invalid_phone'],
  [422, '{"error":"consent_required"}', 'consent_required'],
  [422, '{"error":"<img src=x>"}', 'error'],
  [422, 'not json', 'error'],
  [429, '', 'rate_limited'],
  [500, '', 'error'],
])('%s %s -> %s', async (status, body, kind) =>
  expect(await submitWaitlist(url, payload, { fetchImpl: reply(body, status) })).toEqual({ kind }),
);

it('maps network failure and timeout to error', async () => {
  expect(
    await submitWaitlist(url, payload, {
      fetchImpl: async () => {
        throw new TypeError('offline');
      },
    }),
  ).toEqual({ kind: 'error' });
  expect(
    await submitWaitlist(url, payload, {
      timeoutMs: 20,
      fetchImpl: (_, init) =>
        new Promise((_, reject) =>
          init!.signal!.addEventListener('abort', () => reject(new Error('abort'))),
        ),
    }),
  ).toEqual({ kind: 'error' });
});

it('maps a refused redirect to error', async () => {
  const redirected = async () => {
    throw new TypeError('Failed to fetch: redirect mode is set to error');
  };
  expect(await submitWaitlist(url, payload, { fetchImpl: redirected })).toEqual({ kind: 'error' });
});

it('posts JSON with no credentials and no referrer', async () => {
  let seen: RequestInit | undefined;
  await submitWaitlist(url, payload, {
    fetchImpl: async (_, init) => {
      seen = init;
      return new Response('{}', { status: 201 });
    },
  });
  expect(seen).toMatchObject({
    method: 'POST',
    redirect: 'error',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  expect(seen?.signal).toBeInstanceOf(AbortSignal);
});
