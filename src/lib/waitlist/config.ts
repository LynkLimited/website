export type WaitlistEnv = { endpoint?: string; preview?: string; nodeEnv?: string };
export type WaitlistMode = { mode: 'live'; endpoint: string } | { mode: 'disconnected' };

/** The URL's href when it is a plain https URL: literal `https://`, no credentials. */
const httpsHref = (value: string): string | null => {
  if (!value.startsWith('https://')) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
};

/** Live only for an https endpoint. Anything else, including http:, javascript: and garbage, is not. */
export function resolveWaitlistMode(env: WaitlistEnv): WaitlistMode {
  const href = httpsHref(env.endpoint?.trim() ?? '');
  return href ? { mode: 'live', endpoint: href } : { mode: 'disconnected' };
}

/** Called from next.config.ts: a production build must not ship a form that goes nowhere or over http. */
export function assertWaitlistEnv(env: WaitlistEnv): void {
  if (env.nodeEnv !== 'production') return;
  const endpoint = env.endpoint?.trim();
  if (!endpoint && env.preview !== '1') {
    throw new Error(
      'NEXT_PUBLIC_WAITLIST_ENDPOINT is required for a production build. ' +
        'Set it to the https waitlist URL, or set LYNK_PREVIEW=1 for a local or preview build.',
    );
  }
  if (endpoint && !httpsHref(endpoint)) {
    throw new Error(
      'NEXT_PUBLIC_WAITLIST_ENDPOINT must be an https:// URL without a username or password.',
    );
  }
}

/** Fixed at build time: Next inlines the NEXT_PUBLIC_ value. */
export function waitlistMode(): WaitlistMode {
  return resolveWaitlistMode({ endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT });
}
