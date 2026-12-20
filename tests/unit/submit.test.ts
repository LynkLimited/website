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
  // The Google Sheet (R104) always answers 200, with the result in the body.
  [200, '{"status":"joined"}', 'joined'],
  [200, '{"error":"invalid_phone"}', 'invalid_phone'],
  [200, '{"error":"consent_required"}', 'consent_required'],
  [200, '{"error":"rate_limited"}', 'rate_limited'],
  [200, '{"error":"busy"}', 'error'],
  [200, '{"error":"<img src=x>"}', 'error'],
  [200, '{"status":"<b>hi</b>"}', 'error'],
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

// Plain text needs no CORS preflight, which Apps Script cannot answer; Google answers through a
// redirect to script.googleusercontent.com, so it is followed (R104).
it("posts the JSON as plain text, follows Google's redirect, no credentials, no referrer", async () => {
  let seen: RequestInit | undefined;
  await submitWaitlist(url, payload, {
    fetchImpl: async (_, init) => {
      seen = init;
      return new Response('{}', { status: 201 });
    },
  });
  expect(seen).toMatchObject({
    method: 'POST',
    redirect: 'follow',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  expect(seen?.signal).toBeInstanceOf(AbortSignal);
});
