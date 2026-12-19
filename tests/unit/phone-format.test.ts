import { describe, expect, it } from 'vitest';
import { formatPhoneInput, normalizeRwandaPhone } from '@/lib/waitlist/phone';

/** `|` marks the caret: `'788|1'` is the value `7881` with the caret after `788`. */
const at = (marked: string) => ({ value: marked.replace('|', ''), caret: marked.indexOf('|') });
const show = ({ value, caret }: { value: string; caret: number }) =>
  `${value.slice(0, caret)}|${value.slice(caret)}`;
const type = (marked: string, previous?: string, inputType = 'insertText') =>
  show(formatPhoneInput({ ...at(marked), previous, inputType }));

describe('formatPhoneInput: grouping 3-3-3', () => {
  it.each([
    ['7|', '7|'],
    ['788|', '788|'],
    ['7881|', '788 1|'],
    ['788123|', '788 123|'],
    ['7881234|', '788 123 4|'],
    ['788123456|', '788 123 456|'],
    ['788 123 456|', '788 123 456|'],
    ['788-123-456|', '788 123 456|'],
    ['|', '|'],
  ])('%s becomes %s', (input, expected) => expect(type(input)).toBe(expected));

  it('drops a leading 250 from 12 digits, typed or pasted with a +', () => {
    expect(type('+250788123456|', '', 'insertFromPaste')).toBe('788 123 456|');
    expect(type('250 788 123 456|', '', 'insertFromPaste')).toBe('788 123 456|');
    expect(type('+250 788-123-456|', '', 'insertFromPaste')).toBe('788 123 456|');
  });

  it('drops a leading 0 from 10 digits', () => {
    expect(type('0788123456|', '', 'insertFromPaste')).toBe('788 123 456|');
    expect(type('078 812 3456|', '078 812 345')).toBe('788 123 456|');
  });

  it('leaves anything longer exactly as typed, never truncated', () => {
    expect(type('07881234567|')).toBe('07881234567|');
    expect(type('7881234567|')).toBe('7881234567|');
    expect(type('788 123 4567|', '788 123 456')).toBe('788 123 4567|');
    expect(type('+2507881234567|')).toBe('+2507881234567|');
  });

  it('leaves a country code being typed alone, so +250 can be typed by hand', () => {
    expect(type('+|')).toBe('+|');
    expect(type('+25|')).toBe('+25|');
    expect(type('+250 78|')).toBe('+250 78|');
    expect(type('+44 7911 123456|')).toBe('+44 7911 123456|');
  });

  it('leaves letters and other characters exactly as typed, for the validator to reject', () => {
    expect(type('788a|')).toBe('788a|');
    expect(type('78+8|')).toBe('78+8|');
    expect(type('7881234ab|')).toBe('7881234ab|');
  });
});

describe('formatPhoneInput: caret', () => {
  it('stays after the digit typed in the middle of a group', () => {
    // The caret sat after "788" in "788 456"; the visitor typed 1.
    expect(type('7881| 456', '788 456')).toBe('788 1|45 6');
    expect(type('788 12|45 6', '788 145 6')).toBe('788 12|4 56');
  });

  it('stays after the same digit when typing at the very start', () => {
    expect(type('9|788 123', '788 123')).toBe('9|78 812 3');
  });

  it('counts digits after a dropped prefix', () => {
    expect(type('+25078812|3456', '', 'insertFromPaste')).toBe('788 12|3 456');
    expect(type('0|788123456', '788 123 456')).toBe('|788 123 456');
  });
});

describe('formatPhoneInput: deleting across a group gap', () => {
  it('backspace just after a gap removes the digit before it', () => {
    // "788 |123" and Backspace: the browser removed the space; the digit 8 goes instead.
    expect(type('788|123', '788 123', 'deleteContentBackward')).toBe('78|1 23');
  });

  it('delete just before a gap removes the digit after it', () => {
    // "788| 123" and Delete: the browser removed the space; the digit 1 goes instead.
    expect(type('788|123', '788 123', 'deleteContentForward')).toBe('788| 23');
  });

  it('a space the visitor typed into a value left as typed is deleted like any other', () => {
    expect(type('+250|788', '+250 788', 'deleteContentBackward')).toBe('+250|788');
    expect(type('7881|234567890', '7881 234567890', 'deleteContentForward')).toBe('7881|234567890');
  });

  it('ordinary deletes regroup the rest', () => {
    expect(type('788 12|', '788 123', 'deleteContentBackward')).toBe('788 12|');
    expect(type('788 |23', '788 123', 'deleteContentBackward')).toBe('788| 23');
    expect(type('|', '7', 'deleteContentBackward')).toBe('|');
  });
});

it('every grouped value still normalises to the same E.164 number', () => {
  const grouped = formatPhoneInput({ value: '+250788123456', caret: 13 }).value;
  expect(normalizeRwandaPhone(grouped)).toEqual({
    ok: true,
    national: '788123456',
    e164: '+250788123456',
  });
});

/** Types `text` one key at a time at the end of the field, as the browser and handler would. */
function typeKeys(text: string) {
  let shown = '';
  const steps: { raw: string; shown: string }[] = [];
  for (let i = 0; i < text.length; i++) {
    const value = shown + text[i];
    shown = formatPhoneInput({
      value,
      caret: value.length,
      previous: shown,
      inputType: 'insertText',
    }).value;
    steps.push({ raw: text.slice(0, i + 1), shown });
  }
  return steps;
}
/** Inserts `text` in one event (paste, autofill, drop). */
const insertOnce = (text: string) =>
  formatPhoneInput({ value: text, caret: text.length, previous: '', inputType: 'insertFromPaste' })
    .value;
const verdict = (text: string) => {
  const r = normalizeRwandaPhone(text);
  return r.ok ? r.e164 : 'invalid';
};

describe('formatPhoneInput: invisible format characters (R51)', () => {
  // iPhone Contacts reportedly wraps a copied number in U+202D (LRO) … U+202C (PDF).
  const LRO = '\u202D';
  const PDF = '\u202C';
  /** Unicode category Cf characters the field strips. */
  const CF = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/;

  it('a wrapped +250788123456 shows as 788 123 456 and normalises to +250788123456', () => {
    const shown = insertOnce(`${LRO}+250788123456${PDF}`);
    expect(shown).toBe('788 123 456');
    expect(verdict(shown)).toBe('+250788123456');
  });

  it('a wrapped nine-digit number formats to 788 123 456, caret at the end', () => {
    expect(type(`${LRO}788123456${PDF}|`, '', 'insertFromPaste')).toBe('788 123 456|');
  });

  it('keeps the caret after the same digit when invisible characters sat before it', () => {
    expect(type(`\u200E78\u200F8|123`, '', 'insertFromPaste')).toBe('788| 123');
  });

  it.each([
    `${LRO}+250788123456${PDF}`,
    `${LRO}788123456${PDF}`,
    `\uFEFF0788 123 456`,
    `\u2066+44 7911 123456\u2069`,
    `${LRO}788a${PDF}`,
    `${LRO}0 7 8 8 1 2 3 4 5 6 7 8${PDF}`,
    `\u200E\u200F\u202A\u202B\u202E\u2067\u2068`,
  ])('the value shown for %j holds no format character', (raw) => {
    expect(insertOnce(raw)).not.toMatch(CF);
    for (const step of typeKeys(raw)) expect(step.shown, step.raw).not.toMatch(CF);
  });

  it('strips them from a value left as typed without changing anything visible', () => {
    expect(insertOnce(`\u2066+44 7911 123456\u2069`)).toBe('+44 7911 123456');
    expect(insertOnce(`${LRO}0 7 8 8 1 2 3 4 5 6 7 8${PDF}`)).toBe('0 7 8 8 1 2 3 4 5 6 7 8');
  });
});

describe('formatPhoneInput: one prefix rule, the validator’s', () => {
  it.each(['+0788123456', '00788123456', '+250 (0) 788 123 456', '0 7 8 8 1 2 3 4 5 6 7 8'])(
    '%s stays as inserted and is still rejected',
    (raw) => {
      expect(insertOnce(raw)).toBe(raw);
      expect(normalizeRwandaPhone(insertOnce(raw)).ok).toBe(false);
    },
  );

  it.each(['00788123456', '+250 (0) 788 123 456', '+0788123456'])(
    '%s typed key by key never ends up looking like 788 123 456',
    (raw) => {
      const last = typeKeys(raw).at(-1)!.shown;
      expect(last).not.toBe('788 123 456');
      expect(normalizeRwandaPhone(last).ok).toBe(false);
      // Nothing typed was lost: every digit is still there.
      expect(last.replace(/\D/g, '')).toBe(raw.replace(/\D/g, ''));
    },
  );

  it.each([
    '788123456',
    '0788123456',
    '+250788123456',
    '+250 788 123 456',
    '250788123456',
    '788-123-456',
    '(0788) 123 456',
    '00788123456',
    '+0788123456',
    '+250 (0) 788 123 456',
    '07881234567',
    '2507881234567',
    '0 7 8 8 1 2 3 4 5 6 7 8',
    '788 12a 456',
  ])('what %s shows always gets the same verdict as what was typed', (raw) => {
    for (const step of typeKeys(raw)) expect(verdict(step.shown), step.raw).toBe(verdict(step.raw));
    expect(verdict(insertOnce(raw))).toBe(verdict(raw));
  });
});
