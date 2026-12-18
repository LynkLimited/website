export type AnalyticsEvent =
  | 'waitlist_start'
  | 'waitlist_submit'
  | 'waitlist_success'
  | 'waitlist_error'
  | 'language_change'
  | 'scroll_depth';

type Props = Record<string, string | number | boolean>;

// A run of 7+ digits could be a phone number. Such props are dropped, whatever their key.
const LOOKS_LIKE_PHONE = /\d{7,}/;

export function track(event: AnalyticsEvent, props: Props = {}): void {
  const safe: Props = {};
  for (const [key, value] of Object.entries(props)) {
    if (!LOOKS_LIKE_PHONE.test(String(value))) safe[key] = value;
  }
  try {
    globalThis.plausible?.(event, { props: safe });
  } catch {
    // Analytics must never break the page.
  }
}
