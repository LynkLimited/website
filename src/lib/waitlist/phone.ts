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
