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

/** The result named in a response body, read only as one of these exact strings. */
function fromBody(body: Record<string, unknown>): WaitlistResult {
  const { status, error: code } = body;
  if (status === 'joined' || status === 'already_joined') return { kind: status };
  if (code === 'invalid_phone' || code === 'consent_required' || code === 'rate_limited') {
    return { kind: code };
  }
  return error;
}

/**
 * Posts the sign-up. Only the status code and a few exact strings are ever read from the response,
 * so server text can never reach the page. The Google Sheet (R104, waitlist-sheet/Code.gs) always
 * answers 200 with the result in the body; a server that can set status codes may use 201 and 429.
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
      // Apps Script answers through a redirect to script.googleusercontent.com.
      redirect: 'follow',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      // Plain text makes this a simple request: no CORS preflight, which Apps Script cannot answer.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (res.status === 201) return { kind: 'joined' };
    if (res.status === 429) return { kind: 'rate_limited' };
    if (res.status === 200) return fromBody(await readJson(res));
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
