export type WaitlistEnv = { endpoint?: string; preview?: string; nodeEnv?: string };
export type WaitlistMode = { mode: 'live'; endpoint: string } | { mode: 'disconnected' };

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

/** Live only for an https endpoint. Anything else, including http:, javascript: and garbage, is not. */
export function resolveWaitlistMode(env: WaitlistEnv): WaitlistMode {
  const endpoint = env.endpoint?.trim();
  return endpoint && isHttps(endpoint) ? { mode: 'live', endpoint } : { mode: 'disconnected' };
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
  if (endpoint && !isHttps(endpoint)) {
    throw new Error('NEXT_PUBLIC_WAITLIST_ENDPOINT must be an https:// URL.');
  }
}

/** Fixed at build time: Next inlines the NEXT_PUBLIC_ value. */
export function waitlistMode(): WaitlistMode {
  return resolveWaitlistMode({ endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT });
}
