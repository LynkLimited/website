import type { Locale } from '@/i18n/routing';

export type WaitlistPayload = {
  phone: string;
  consent: true;
  locale: Locale;
  source: 'hero' | 'final';
  hp: string;
  elapsedMs: number;
};
export type WaitlistResult = {
  kind:
    'joined' | 'already_joined' | 'invalid_phone' | 'consent_required' | 'rate_limited' | 'error';
};

const error: WaitlistResult = { kind: 'error' };

async function readJson(res: Response): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await res.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/**
 * Posts the sign-up. Only the status code and two exact strings are ever read from the response,
 * so server text can never reach the page.
 */
export async function submitWaitlist(
  endpoint: string,
  payload: WaitlistPayload,
  opts: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<WaitlistResult> {
  const { timeoutMs = 15000, fetchImpl = fetch } = opts;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (res.status === 201) return { kind: 'joined' };
    if (res.status === 429) return { kind: 'rate_limited' };
    if (res.status === 200) {
      return (await readJson(res)).status === 'already_joined' ? { kind: 'already_joined' } : error;
    }
    if (res.status === 422) {
      const { error: code } = await readJson(res);
      return code === 'invalid_phone' || code === 'consent_required' ? { kind: code } : error;
    }
    return error;
  } catch {
    return error;
  } finally {
    clearTimeout(timer);
  }
}
