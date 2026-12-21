// Reads the day's closing share prices from the Rwanda Stock Exchange into
// src/content/rse-prices.json, which the marquee shows (R107).
//
//   npm run prices    (the deploy runs it before each build, weekdays at 15:30 Kigali time)
//
// The RSE posts each session's closing prices on its Equities page; it has no public API, so this
// reads that page's table. Everything taken from it is checked before it is kept: only the five
// companies the marquee shows, only numbers, a real date, no move a market could not make. If the
// page cannot be read or fails a check, the file is left as it is, with the date of its own prices,
// and the deploy goes on: the site never shows a guess, and the RSE being down never stops it.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const SOURCE = 'https://rse.rw/equities-market';

/** The marquee's companies, in its order (src/components/sections/marquee-bands.ts). */
export const TICKERS = ['BOK', 'MTNR', 'BLR', 'IMR', 'CMR'];

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const HOUR = 3_600_000;
/** Kigali is UTC+2 all year: Rwanda keeps no summer time. */
const KIGALI = 2 * HOUR;

/** A price as the RSE writes it: "730", "1,200", "1,730.5". Anything else is refused. */
function price(cell, ticker) {
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(cell)) {
    throw new Error(`${ticker}: ${JSON.stringify(cell.slice(0, 40))} is not a price`);
  }
  return Number(cell.replaceAll(',', ''));
}

/** A table cell's text: tags dropped, entities that matter decoded, spaces collapsed. */
const text = (cell) =>
  cell
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The five companies' closing and previous prices from the RSE's Equities page, and when the RSE
 * last updated them. The page gives no year ("Last updated - 18 December 14:49 GMT+2"): it is the
 * year in Kigali at `now`, or the one before when that date has not happened yet (a December
 * stamp read in January).
 */
export function parseRsePrices(html, now = new Date()) {
  const stamp = html.match(
    /Last updated\s*-\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{1,2}):(\d{2})\s*GMT\+2/,
  );
  if (!stamp) throw new Error('the page has no "Last updated" stamp');
  const [day, hour, minute] = [stamp[1], stamp[3], stamp[4]].map(Number);
  const month = MONTHS.indexOf(stamp[2].toLowerCase());
  if (month < 0) throw new Error(`"${stamp[2]}" is not a month`);
  const at = (year) => Date.UTC(year, month, day, hour, minute) - KIGALI;
  const year = new Date(now.getTime() + KIGALI).getUTCFullYear();
  const updated = at(year) > now.getTime() + 24 * HOUR ? at(year - 1) : at(year);
  if (new Date(updated + KIGALI).getUTCDate() !== day)
    throw new Error(`${day} ${stamp[2]} is not a date`);

  const found = new Map();
  for (const [, row] of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((c) => text(c[1]));
    if (cells.length < 3) continue;
    const ticker = cells[0].split(' ').pop();
    if (!TICKERS.includes(ticker)) continue;
    if (found.has(ticker)) throw new Error(`${ticker} is in the table twice`);
    found.set(ticker, { close: price(cells[1], ticker), previous: price(cells[2], ticker) });
  }
  const missing = TICKERS.filter((t) => !found.has(t));
  if (missing.length) throw new Error(`the table has no ${missing.join(', ')}`);

  return {
    source: SOURCE,
    updated: new Date(updated).toISOString(),
    prices: Object.fromEntries(TICKERS.map((t) => [t, found.get(t)])),
  };
}

/**
 * Throws unless `snapshot` is fit to show: from the RSE, dated, exactly the five companies, each
 * price positive, and no day's move past half the price (columns misread, not a market). Given the
 * snapshot already kept, also refuses a close more than twice or under half the kept one.
 */
export function checkSnapshot(snapshot, kept) {
  if (snapshot?.source !== SOURCE) throw new Error(`the prices are not from ${SOURCE}`);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(snapshot.updated ?? '')) {
    throw new Error(`${JSON.stringify(snapshot.updated)} is not a date`);
  }
  const tickers = Object.keys(snapshot.prices ?? {});
  if (tickers.join() !== TICKERS.join()) throw new Error(`the companies are ${tickers.join(', ')}`);
  for (const t of TICKERS) {
    const { close, previous } = snapshot.prices[t];
    for (const v of [close, previous]) {
      if (!Number.isFinite(v) || v <= 0 || v > 1_000_000)
        throw new Error(`${t}: ${v} is not a price`);
    }
    if (Math.abs(close / previous - 1) > 0.5)
      throw new Error(`${t}: ${previous} to ${close} in a day`);
    const last = kept?.prices?.[t]?.close;
    if (last && (close > last * 2 || close < last / 2))
      throw new Error(`${t}: ${last} to ${close}`);
  }
}

/** The day in Kigali (YYYY-MM-DD) of an instant: the day the market closed at those prices. */
export function kigaliDate(iso) {
  return new Date(Date.parse(iso) + KIGALI).toISOString().slice(0, 10);
}

/** Runs `load` up to `tries` times, `wait` ms apart, and returns its first success. */
export async function withRetries(load, tries, wait) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await load();
    } catch (error) {
      if (attempt >= tries) throw error;
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}

/** The Equities page's HTML, or an error saying why not. */
async function fetchPage() {
  const res = await fetch(SOURCE, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; rse-close-reader/1.0)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`the RSE answered ${res.status}`);
  const html = await res.text();
  if (html.length > 5_000_000) throw new Error('the page is far larger than it should be');
  return html;
}

async function main() {
  const file = new URL('../src/content/rse-prices.json', import.meta.url);
  const kept = JSON.parse(readFileSync(file, 'utf8'));
  try {
    // Its server is slow now and then: three tries, ten seconds apart.
    const html = await withRetries(fetchPage, 3, 10_000);
    const read = parseRsePrices(html);
    checkSnapshot(read, kept);
    if (read.updated < kept.updated) throw new Error(`its prices (${read.updated}) are older`);
    writeFileSync(file, `${JSON.stringify(read, null, 2)}\n`);
    const line = TICKERS.map((t) => `${t} ${read.prices[t].close}`).join(', ');
    console.log(`RSE close of ${kigaliDate(read.updated)}: ${line}`);
  } catch (error) {
    // A GitHub Actions warning: the deploy goes on with the prices already kept.
    const why = error.cause?.code ? `${error.message} (${error.cause.code})` : error.message;
    console.log(
      `::warning title=RSE prices::Kept the close of ${kigaliDate(kept.updated)}: ${why}`,
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
