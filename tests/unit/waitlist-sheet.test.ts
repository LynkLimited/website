import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';
import { normalizeRwandaPhone } from '@/lib/waitlist/phone';

/**
 * The waitlist backend (R104). Daniel: "setup a google sheet that handles holding that
 * information". waitlist-sheet/Code.gs is a Google Apps Script web app bound to that sheet; these
 * tests run it in a sandbox against fakes of the Google services it uses.
 */
const SOURCE = readFileSync(new URL('../../waitlist-sheet/Code.gs', import.meta.url), 'utf8');
const SITE = 'https://lynklimited.github.io/website';

type Cell = unknown;

/** A sheet as Google stores it: a leading ' keeps text as text (and is not stored). */
class FakeSheet {
  raw: Cell[][] = [];
  values: Cell[][] = [];
  frozen = 0;
  appendRow(row: Cell[]) {
    this.raw.push([...row]);
    this.values.push(row.map((c) => (typeof c === 'string' && c.startsWith("'") ? c.slice(1) : c)));
    return this;
  }
  getLastRow() {
    return this.values.length;
  }
  getRange(row: number, col: number, rows = 1, cols = 1) {
    const values = this.values;
    return {
      getValues: () =>
        values.slice(row - 1, row - 1 + rows).map((r) => r.slice(col - 1, col - 1 + cols)),
    };
  }
  setFrozenRows(n: number) {
    this.frozen = n;
  }
}

function load({ lock = true, broken = false } = {}) {
  const sheets = new Map<string, FakeSheet>();
  const cache = new Map<string, string>();
  const logs: string[] = [];
  const say = (...args: unknown[]) => logs.push(args.map(String).join(' '));
  const book = {
    getSheetByName: (name: string) => sheets.get(name) ?? null,
    insertSheet: (name: string) => {
      const sheet = new FakeSheet();
      sheets.set(name, sheet);
      return sheet;
    },
  };
  const context = vm.createContext({
    console: { log: say, info: say, warn: say, error: say },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => {
        if (broken) throw new Error('Service unavailable');
        return book;
      },
    },
    LockService: { getScriptLock: () => ({ tryLock: () => lock, releaseLock: () => {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => void cache.set(k, v),
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (text: string) => ({
        text,
        mime: '',
        setMimeType(m: string) {
          this.mime = m;
          return this;
        },
      }),
    },
    HtmlService: {
      createHtmlOutput: (html: string) => ({
        html,
        title: '',
        setTitle(t: string) {
          this.title = t;
          return this;
        },
        addMetaTag() {
          return this;
        },
      }),
    },
  });
  vm.runInContext(SOURCE, context);
  const doPost = context.doPost as (e: unknown) => { text?: string; mime?: string; html?: string };
  const json = (body: unknown) => {
    const out = doPost({
      parameter: {},
      postData: {
        type: 'text/plain',
        contents: typeof body === 'string' ? body : JSON.stringify(body),
      },
    });
    expect(out.mime).toBe('JSON');
    return JSON.parse(out.text!) as Record<string, string>;
  };
  const form = (fields: Record<string, string>) =>
    doPost({
      parameter: fields,
      postData: { type: 'application/x-www-form-urlencoded', contents: '' },
    }).html!;
  return { json, form, sheet: () => sheets.get('Waitlist'), logs, context };
}

const signUp = (phone: string, extra: Record<string, unknown> = {}) => ({
  phone,
  consent: true,
  locale: 'en',
  source: 'hero',
  hp: '',
  elapsedMs: 4200,
  ...extra,
});

describe('a sign-up from the site (JSON, JavaScript on)', () => {
  it('adds one row: the time, the number as text, the language, consent; nothing else', () => {
    const s = load();
    expect(s.json(signUp('+250788123456', { locale: 'rw' }))).toEqual({ status: 'joined' });
    const sheet = s.sheet()!;
    expect(sheet.values[0]).toEqual(['Signed up', 'Phone', 'Language', 'Consent']);
    expect(sheet.frozen).toBe(1);
    expect(sheet.raw).toHaveLength(2);
    const [time, phone, locale, consent] = sheet.raw[1];
    expect(Object.prototype.toString.call(time)).toBe('[object Date]');
    expect(phone).toBe("'+250788123456");
    expect([locale, consent]).toEqual(['rw', 'yes']);
    expect(sheet.raw[1]).toHaveLength(4);
  });

  it('the same number again, however it is typed, adds nothing and answers exactly like a new one', () => {
    // Security review (R104): a distinct already_joined would let anyone check whether someone's
    // number is on Lynk's list, and Apps Script cannot rate-limit per IP to contain that.
    const s = load();
    const first = s.json(signUp('+250788123456'));
    expect(s.json(signUp('0788 123 456'))).toEqual(first);
    expect(s.json(signUp('+250 788-123-456'))).toEqual({ status: 'joined' });
    expect(s.sheet()!.raw).toHaveLength(2);
  });

  it('the no-JavaScript page for a repeat is the same page as for a new sign-up', () => {
    const s = load();
    const page = () => s.form({ phone: '788123456', consent: 'on', locale: 'fr' });
    expect(page()).toBe(page());
    expect(s.sheet()!.raw).toHaveLength(2);
  });

  it.each([
    '',
    '12345',
    '+254712345678',
    '0688123456',
    '788123456789',
    '=HYPERLINK("https://x.example","win")',
    '+250788123456\n=1+1',
  ])('refuses %j as invalid_phone and stores nothing', (phone) => {
    const s = load();
    expect(s.json(signUp(phone))).toEqual({ error: 'invalid_phone' });
    expect(s.sheet()?.raw.length ?? 0).toBeLessThanOrEqual(1);
  });

  it.each(['not json', '[]', 'null', '{"phone": 788123456}'])('refuses a body of %j', (body) => {
    expect(load().json(body)).toEqual({ error: 'invalid_phone' });
  });

  it('without consent: consent_required, nothing stored', () => {
    const s = load();
    expect(s.json(signUp('788123456', { consent: false }))).toEqual({ error: 'consent_required' });
    expect(s.json(signUp('788123456', { consent: 'yes' }))).toEqual({ error: 'consent_required' });
    expect(s.sheet()?.raw.length ?? 0).toBeLessThanOrEqual(1);
  });

  it('a filled honeypot looks joined to the bot and stores nothing', () => {
    const s = load();
    expect(s.json(signUp('788123456', { hp: 'http://spam.example' }))).toEqual({
      status: 'joined',
    });
    expect(s.sheet()?.raw.length ?? 0).toBeLessThanOrEqual(1);
  });

  it('a language the site does not have is stored as en', () => {
    const s = load();
    s.json(signUp('788123456', { locale: '=IMPORTXML("x")' }));
    expect(s.sheet()!.raw[1][2]).toBe('en');
  });

  it('more than 60 sign-ups in a minute: rate_limited (Apps Script cannot see addresses)', () => {
    const s = load();
    vm.runInContext('now_ = function () { return 6e6; }', s.context); // one fixed minute
    for (let i = 0; i < 60; i++) {
      expect(s.json(signUp(`7881${String(i).padStart(5, '0')}`))).toEqual({ status: 'joined' });
    }
    expect(s.json(signUp('799999999'))).toEqual({ error: 'rate_limited' });
    expect(s.sheet()!.raw).toHaveLength(61);
  });

  it('busy (another sign-up holds the lock for 10 s), or broken: an error the site shows as one', () => {
    expect(load({ lock: false }).json(signUp('788123456'))).toEqual({ error: 'busy' });
    const broken = load({ broken: true });
    expect(broken.json(signUp('788123456'))).toEqual({ error: 'server' });
    expect(broken.logs.join('\n')).not.toMatch(/788\s?123\s?456/);
  });

  it('never writes a phone number to the logs', () => {
    const s = load();
    s.json(signUp('788123456'));
    s.json(signUp('788123456'));
    s.json(signUp('bad'));
    expect(s.logs.join('\n')).not.toMatch(/788\s?123\s?456/);
  });
});

describe('a sign-up without JavaScript (the plain form post)', () => {
  const fields = (phone: string, more: Record<string, string> = {}) => ({
    phone,
    dialCode: '+250',
    consent: 'on',
    locale: 'fr',
    source: 'hero',
    hp: '',
    ...more,
  });

  it('stores it and answers with a page in its language that leads back to the site', () => {
    const s = load();
    const html = s.form(fields('0788 123 456'));
    expect(s.sheet()!.raw[1].slice(1)).toEqual(["'+250788123456", 'fr', 'yes']);
    expect(html).toContain(fr.waitlist.success.replace(/'/g, '&#39;'));
    expect(html).toContain(`href="${SITE}/fr/?joined=1#joined"`);
    expect(html).toContain('<base target="_top">');
  });

  it('an invalid number, or no consent, says so and links back to the form', () => {
    const s = load();
    const html = s.form(fields('12'));
    expect(html).toContain(fr.waitlist.errors.invalid);
    expect(html).toContain(`href="${SITE}/fr/#waitlist-hero"`);
    expect(s.form(fields('788123456', { consent: '' }))).toContain(fr.waitlist.errors.consent);
  });

  it('links only to the site, whatever language is posted', () => {
    const html = load().form(fields('788123456', { locale: '//evil.example' }));
    expect(html).toContain(`href="${SITE}/en/?joined=1#joined"`);
    expect(html).not.toContain('evil');
  });
});

describe('setup, run once from the Apps Script editor', () => {
  it('makes the Waitlist tab with its headings, and running it again changes nothing', () => {
    const s = load();
    vm.runInContext('setup(); setup();', s.context);
    expect(s.sheet()!.values).toEqual([['Signed up', 'Phone', 'Language', 'Consent']]);
  });
});

describe('the number rules match the site (src/lib/waitlist/phone.ts)', () => {
  it('on every kind of input people type or paste', () => {
    const normalize = vm.runInContext('normalizePhone_', load().context) as (v: unknown) => unknown;
    const inputs = [
      '788123456',
      '0788123456',
      '0788 123 456',
      '+250788123456',
      '+250 788-123-456',
      '250788123456',
      '(078) 812-3456',
      '\u202D+250 788 123 456\u202C',
      '788.123.456',
      '',
      ' ',
      '12345',
      '+254712345678',
      '0688123456',
      '788123456789',
      '+2507881234567',
      '7881234567',
      'abc',
      '788 123 45a',
      '+ 250 788 123 456',
      '++250788123456',
      '0250788123456',
      '\u200B0788123456',
    ];
    for (const input of inputs) {
      const site = normalizeRwandaPhone(input);
      expect(normalize(input), JSON.stringify(input)).toBe(site.ok ? site.e164 : null);
    }
  });
});

describe('the words match the site', () => {
  it.each([
    ['en', en],
    ['rw', rw],
    ['fr', fr],
  ] as const)('%s', (locale, m) => {
    const messages = vm.runInContext('MESSAGES', load().context) as Record<
      string,
      Record<string, string>
    >;
    expect(messages[locale]).toEqual({
      joined: m.waitlist.success,
      already_joined: m.waitlist.alreadyJoined,
      invalid_phone: m.waitlist.errors.invalid,
      consent_required: m.waitlist.errors.consent,
      rate_limited: m.waitlist.rateLimited,
      error: m.waitlist.errors.generic,
    });
  });
});
