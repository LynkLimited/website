/** @OnlyCurrentDoc  Access to this one spreadsheet only, never the rest of the Drive. */

/**
 * Lynk waitlist: keeps each sign-up from the website as a row in this Google Sheet (R104).
 *
 * Set-up (waitlist-sheet/README.md): in the sheet, Extensions → Apps Script, replace the editor's
 * contents with this file, run `setup` once, then Deploy → New deployment → Web app, with
 * "Execute as: Me" and "Who has access: Anyone". Its /exec address is the website's
 * NEXT_PUBLIC_WAITLIST_ENDPOINT.
 *
 * It keeps four things and nothing more: when, the number (+2507…), the site's language, and that
 * the person agreed to a text. It never writes a number to the logs. The site posts JSON as plain
 * text (no CORS preflight, which Apps Script cannot answer) and reads the answer from the body:
 * {"status":"joined"} (also for a number already listed) or {"error":"invalid_phone"|"consent_required"|
 * "rate_limited"|"busy"|"server"}. Without JavaScript the form posts here directly and gets a short
 * page that leads back to the site. tests/unit/waitlist-sheet.test.ts runs this file.
 */

/** The website's address, folder included. Links back to the site are only ever built on it. */
const SITE = 'https://lynklimited.github.io/website';
const SHEET = 'Waitlist';
const HEADERS = ['Signed up', 'Phone', 'Language', 'Consent'];
const LOCALES = ['en', 'rw', 'fr'];
/** Sign-ups per minute, all together: Apps Script cannot see who is asking, so this bounds a flood. */
const PER_MINUTE = 60;
/** Invisible format characters a copied number can carry (as src/lib/waitlist/phone.ts). */
const FORMAT_CHARS =
  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]/g;

/** The site’s own words (messages/*.json), for the page a sign-up without JavaScript lands on. */
const MESSAGES = {
  en: {
    joined: "You're on the list. We'll text you when Lynk launches.",
    already_joined: "You're already on the list. We'll text you when Lynk launches.",
    invalid_phone: 'Enter a valid Rwanda mobile number: 9 digits starting with 7.',
    consent_required: 'Please agree to receive a text so we can add you.',
    rate_limited: 'Too many tries. Please wait a moment and try again.',
    error: 'Something went wrong. Please try again.',
  },
  rw: {
    joined: 'Wanditswe ku rutonde. Tuzakohereza ubutumwa Lynk nitangira.',
    already_joined: 'Usanzwe uri ku rutonde. Tuzakohereza ubutumwa Lynk nitangira.',
    invalid_phone: 'Andika nimero ya telefone yo mu Rwanda ikoze imibare 9 itangirira kuri 7.',
    consent_required: 'Nyamuneka wemere kubona ubutumwa kugira ngo tukwandike.',
    rate_limited: 'Wagerageje inshuro nyinshi. Tegereza gato wongere ugerageze.',
    error: 'Hari ikitagenze neza. Ongera ugerageze.',
  },
  fr: {
    joined: 'Vous êtes sur la liste. Nous vous enverrons un SMS au lancement de Lynk.',
    already_joined: 'Vous êtes déjà sur la liste. Nous vous enverrons un SMS au lancement de Lynk.',
    invalid_phone: 'Saisissez un numéro mobile rwandais valide : 9 chiffres commençant par 7.',
    consent_required: 'Veuillez accepter de recevoir un SMS pour que nous puissions vous inscrire.',
    rate_limited: 'Trop de tentatives. Patientez un instant puis réessayez.',
    error: "Une erreur s'est produite. Veuillez réessayer.",
  },
};

/** Runs on every sign-up. */
function doPost(e) {
  const isForm = Boolean(
    e && e.postData && e.postData.type === 'application/x-www-form-urlencoded',
  );
  const params = (e && e.parameter) || {};
  let result;
  try {
    result = join_(
      isForm ? fromForm_(params) : fromJson_(e && e.postData ? e.postData.contents : ''),
    );
  } catch (err) {
    console.error('waitlist: ' + (err && err.message ? err.message : 'failed'));
    result = { error: 'server' };
  }
  return isForm ? page_(result, localeOf_(params.locale)) : json_(result);
}

/** Run once from the editor: makes the Waitlist tab and asks for access to this sheet. */
function setup() {
  sheet_();
}

function join_(input) {
  if (input.hp) return { status: 'joined' }; // a bot filled the hidden field: let it think it worked
  const phone = normalizePhone_(input.phone);
  if (!phone) return { error: 'invalid_phone' };
  if (!input.consent) return { error: 'consent_required' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { error: 'busy' };
  try {
    if (overLimit_()) return { error: 'rate_limited' };
    const sheet = sheet_();
    // A repeat gets the same answer as a new sign-up, so nobody can test whether a number is listed.
    if (has_(sheet, phone)) return { status: 'joined' };
    // The leading ' keeps the number as text, so Sheets never reads it as a number or a formula.
    sheet.appendRow([new Date(), "'" + phone, localeOf_(input.locale), 'yes']);
    return { status: 'joined' };
  } finally {
    lock.releaseLock();
  }
}

function fromJson_(text) {
  let body = null;
  try {
    body = JSON.parse(text);
  } catch (err) {
    body = null;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) body = {};
  return {
    phone: typeof body.phone === 'string' ? body.phone : '',
    consent: body.consent === true,
    locale: body.locale,
    hp: typeof body.hp === 'string' ? body.hp : '',
  };
}

function fromForm_(params) {
  return {
    phone: typeof params.phone === 'string' ? params.phone : '',
    consent: params.consent === 'on',
    locale: params.locale,
    hp: typeof params.hp === 'string' ? params.hp : '',
  };
}

/** A Rwandan mobile number as +2507XXXXXXXX, or null: the same rules as the site. */
function normalizePhone_(input) {
  const text = String(input == null ? '' : input)
    .replace(FORMAT_CHARS, '')
    .trim();
  if (!text || !/^\+?[\d\s\-().]+$/.test(text)) return null;
  let digits = text.replace(/\D/g, '');
  if (text.charAt(0) === '+' && digits.indexOf('250') !== 0) return null;
  if (digits.length === 12 && digits.indexOf('250') === 0) digits = digits.slice(3);
  else if (digits.length === 10 && digits.charAt(0) === '0') digits = digits.slice(1);
  return /^7\d{8}$/.test(digits) ? '+250' + digits : null;
}

function localeOf_(value) {
  return LOCALES.indexOf(value) >= 0 ? value : 'en';
}

function now_() {
  return Date.now();
}

/** Counts this sign-up against the current minute; true when the minute is already full. */
function overLimit_() {
  const cache = CacheService.getScriptCache();
  const key = 'minute-' + Math.floor(now_() / 60000);
  const count = Number(cache.get(key)) || 0;
  if (count >= PER_MINUTE) return true;
  cache.put(key, String(count + 1), 120);
  return false;
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET);
  if (!sheet) {
    sheet = book.insertSheet(SHEET);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function has_(sheet, phone) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  return sheet
    .getRange(2, 2, last - 1, 1)
    .getValues()
    .some(function (row) {
      return String(row[0]) === phone;
    });
}

function json_(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/** The page a sign-up without JavaScript lands on, in its language, leading back to the site. */
function page_(result, locale) {
  const words = MESSAGES[locale];
  const joined = result.status === 'joined' || result.status === 'already_joined';
  const text = words[result.status || result.error] || words.error;
  const back = SITE + '/' + locale + (joined ? '/?joined=1#joined' : '/#waitlist-hero');
  const html =
    '<!DOCTYPE html><html lang="' +
    locale +
    '"><head><base target="_top"><style>' +
    'body{margin:0;font:18px/1.5 system-ui,sans-serif;background:#09251A;color:#EEFCF6}' +
    'main{max-width:32rem;margin:20vh auto;padding:0 1.5rem}' + // green-950, green-50, green-300
    'a{color:#7CDEB7;font-weight:600}' +
    '</style></head><body><main><p>' +
    escape_(text) +
    '</p><p><a href="' +
    back +
    '">← Lynk</a></p></main></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle('Lynk')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function escape_(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
