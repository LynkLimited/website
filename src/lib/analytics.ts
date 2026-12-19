export type AnalyticsEvent =
  | 'waitlist_start'
  | 'waitlist_submit'
  | 'waitlist_success'
  | 'waitlist_error'
  | 'language_change'
  | 'scroll_depth';

type Props = Record<string, string | number | boolean>;

// Props are kept only if they are plain strings, numbers or booleans with fewer than 7 digits of
// any script in total. Separators, however written, cannot hide a phone number from a count.
const MAX_DIGITS = 6;

function isSafe(value: unknown): boolean {
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') {
    return false;
  }
  return (String(value).match(/\p{Nd}/gu)?.length ?? 0) <= MAX_DIGITS;
}

export function track(event: AnalyticsEvent, props: Props = {}): void {
  try {
    const safe: Props = {};
    for (const [key, value] of Object.entries(props)) {
      if (isSafe(value)) safe[key] = value;
    }
    globalThis.plausible?.(event, { props: safe });
  } catch {
    // Analytics must never break the page.
  }
}
