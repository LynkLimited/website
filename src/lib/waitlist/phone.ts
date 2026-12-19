export type PhoneResult =
  { ok: true; national: string; e164: string } | { ok: false; error: 'empty' | 'invalid' };

/**
 * Invisible Unicode format characters (category Cf): bidi marks, embeddings, overrides and
 * isolates (U+200E, U+200F, U+202A–U+202E, U+2066–U+2069), zero-width characters, the soft hyphen
 * and the BOM (U+FEFF). iPhone Contacts reportedly wraps a copied number in U+202D … U+202C, so a
 * valid paste would otherwise be rejected with no visible cause. They carry nothing a person typed.
 */
const FORMAT_CHARS =
  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]/g;

/** `text` without its invisible format characters. */
export const stripFormatChars = (text: string) => text.replace(FORMAT_CHARS, '');

/** Rwandan mobile numbers: nine digits starting with 7, typed with or without +250 or a leading 0. */
export function normalizeRwandaPhone(input: string): PhoneResult {
  const text = stripFormatChars(input).trim();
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

/** Digits and spaces only: regrouping these changes nothing but the spacing. */
const PLAIN = /^[\d\s]*$/;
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
 * - a number the validator accepts is shown as its nine national digits, so a +250, 250 or 0
 *   prefix drops away (the card already shows +250). The prefix rule lives only in
 *   `normalizeRwandaPhone`, so the field can never make an invalid entry look valid;
 * - otherwise, a plain value (digits and spaces) of nine digits or fewer is grouped 3-3-3;
 * - anything else (more digits, letters, a +, brackets) is left exactly as typed, never cut,
 *   so the validator can say what is wrong with it.
 * The caret stays after the same digit. When an edit only removed a group gap, the digit beside
 * the gap goes instead, so Backspace and Delete never stall on a space.
 * Invisible format characters (see `stripFormatChars`) are dropped first, on every path, so the
 * field never holds one.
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
  let text = stripFormatChars(value);
  // The caret moves back by the invisible characters that sat before it.
  let at = stripFormatChars(value.slice(0, caret)).length;
  if (previous != null) previous = stripFormatChars(previous);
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

  const parsed = normalizeRwandaPhone(text);
  let digits: string;
  if (parsed.ok) digits = parsed.national;
  else if (PLAIN.test(text) && countDigits(text) <= 9) digits = text.replace(/\D/g, '');
  else return { value: text, caret: at };
  // The prefix digits the validator dropped (250 or 0), if any.
  const dropped = countDigits(text) - digits.length;

  const grouped = digits.replace(/(\d{3})(?=\d)/g, '$1 ');
  const before = Math.max(0, countDigits(text.slice(0, at)) - dropped);
  return { value: grouped, caret: afterDigit(grouped, before) };
}
