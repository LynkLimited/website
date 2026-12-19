export type PhoneResult =
  { ok: true; national: string; e164: string } | { ok: false; error: 'empty' | 'invalid' };

/** Rwandan mobile numbers: nine digits starting with 7, typed with or without +250 or a leading 0. */
export function normalizeRwandaPhone(input: string): PhoneResult {
  const text = input.trim();
  if (!text) return { ok: false, error: 'empty' };
  // Only digits and the separators people type are allowed; letters are never "ignored".
  if (!/^\+?[\d\s\-().]+$/.test(text)) return { ok: false, error: 'invalid' };
  let digits = text.replace(/\D/g, '');
  if (text.startsWith('+') && !digits.startsWith('250')) return { ok: false, error: 'invalid' };
  if (digits.length === 12 && digits.startsWith('250')) digits = digits.slice(3);
  else if (digits.length === 10 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^7\d{8}$/.test(digits)) return { ok: false, error: 'invalid' };
  return { ok: true, national: digits, e164: `+250${digits}` };
}

/** What the visitor may type: digits and the separators people use, a + only in front. */
const TYPABLE = /^\+?[\d\s\-().]*$/;
const countDigits = (text: string) => text.replace(/\D/g, '').length;
/** A value this formatter produced: `788`, `788 1`, `788 123 456`. */
const GROUPED = /^(\d{3} )*\d{1,3}$/;

/** The index just after the nth digit of `text` (0 for n = 0). */
function afterDigit(text: string, n: number) {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i]) && ++seen === n) return i + 1;
  }
  return text.length;
}

export type PhoneEdit = { value: string; caret: number };

/**
 * Groups a Rwandan mobile number as `788 123 456` while it is typed. Runs on every `input` event:
 * - a leading 250 (12 digits) or 0 (10 digits) is dropped, since +250 is already shown;
 * - nine digits or fewer are grouped 3-3-3;
 * - anything else (more digits, letters, a foreign +code) is left exactly as typed, never cut,
 *   so the validator can say what is wrong with it.
 * The caret stays after the same digit. When an edit only removed a group gap, the digit beside
 * the gap goes instead, so Backspace and Delete never stall on a space.
 */
export function formatPhoneInput({
  value,
  caret,
  previous,
  inputType,
}: {
  value: string;
  caret: number;
  /** The field's value before this edit, when known. */
  previous?: string | null;
  inputType?: string;
}): PhoneEdit {
  let text = value;
  let at = caret;
  // Only gaps this formatter inserted get the special delete; a space the visitor typed is theirs.
  const removedGap =
    previous != null &&
    GROUPED.test(previous) &&
    previous.length === text.length + 1 &&
    previous[at] === ' ' &&
    previous.slice(0, at) + previous.slice(at + 1) === text;
  if (removedGap && inputType === 'deleteContentBackward' && /\d/.test(text[at - 1] ?? '')) {
    text = text.slice(0, at - 1) + text.slice(at);
    at -= 1;
  } else if (removedGap && inputType === 'deleteContentForward' && /\d/.test(text[at] ?? '')) {
    text = text.slice(0, at) + text.slice(at + 1);
  }

  const unchanged = { value: text, caret: at };
  if (!TYPABLE.test(text)) return unchanged;
  let digits = text.replace(/\D/g, '');
  let dropped = 0;
  if (digits.length === 12 && digits.startsWith('250')) dropped = 3;
  else if (digits.length === 10 && digits.startsWith('0')) dropped = 1;
  // A + with any other count is a country code still being typed, or a foreign number.
  else if (text.trimStart().startsWith('+')) return unchanged;
  digits = digits.slice(dropped);
  if (digits.length > 9) return unchanged;

  const grouped = digits.replace(/(\d{3})(?=\d)/g, '$1 ');
  const before = Math.max(0, countDigits(text.slice(0, at)) - dropped);
  return { value: grouped, caret: afterDigit(grouped, before) };
}
