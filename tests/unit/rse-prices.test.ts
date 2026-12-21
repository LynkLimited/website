import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  SOURCE,
  TICKERS,
  checkSnapshot,
  kigaliDate,
  parseRsePrices,
  withRetries,
} from '../../scripts/rse-prices.mjs';

/**
 * The marquee's share prices, read from the Rwanda Stock Exchange itself (R107). Daniel: "is there
 * an institution you can call that gets you the real stock prices of those companies? if yes, tie
 * it". The RSE posts each day's closing prices on its Equities page; it has no public API, so the
 * deploy reads that page's table (scripts/rse-prices.mjs) and the page shows what it read.
 */

/** One row of the RSE's table, as its page writes it. */
const row = (name: string, ticker: string, close: string, previous: string) =>
  `<tr> <td><img src="https://rse.rw/assets/icons/x.png" alt="" class="table-image" /> ` +
  `<span class="security-name">${name}</span> ${ticker}</td> <td>${close}</td> <td>${previous}</td> ` +
  `<td><img src="x.png" alt="" class="chevron-icon" /><span class="table-change-text">0.00 (0.00%)</span> </td> ` +
  `<td>2,100</td> <td>1,533,000</td> </tr>`;

const page = (stamp: string, rows: string[]) =>
  `<html><body><div class="col-md-6 px-5 text-end"> <span class="home-stats-status-icon">` +
  `<i class="fas fa-circle"></i>&nbsp;&nbsp;&nbsp; </span> Last updated - ${stamp} </div>` +
  `<table><thead><tr><th>Securities</th><th>Closing</th><th>Previous</th></tr></thead><tbody>` +
  rows.join('\n') +
  `</tbody></table></body></html>`;

const FIVE = [
  row('I&amp;M Bank Rwanda PLC', 'IMR', '128', '127'),
  row('CIMERWA PLC', 'CMR', '168', '168'),
  row('Nation Media Group PLC', 'NMG', '1,200', '1,200'),
  row('Bank of Kigali Group PLC', 'BOK', '730', '730'),
  row('MTN Rwanda PLC', 'MTNR', '218', '218'),
  row('BRALIRWA PLC', 'BLR', '580', '583'),
];
const NOW = new Date('2026-12-21T09:00:00Z');

describe('parseRsePrices', () => {
  it('reads each of the five companies’ close and previous close, in the marquee’s order', () => {
    const read = parseRsePrices(page('18 December 14:49 GMT+2', FIVE), NOW);
    expect(TICKERS).toEqual(['BOK', 'MTNR', 'BLR', 'IMR', 'CMR']);
    expect(read).toEqual({
      source: SOURCE,
      updated: '2026-12-18T12:49:00.000Z',
      prices: {
        BOK: { close: 730, previous: 730 },
        MTNR: { close: 218, previous: 218 },
        BLR: { close: 580, previous: 583 },
        IMR: { close: 128, previous: 127 },
        CMR: { close: 168, previous: 168 },
      },
    });
    expect(Object.keys(read.prices)).toEqual(TICKERS);
  });

  it('reads thousands separators and decimals', () => {
    const rows = FIVE.map((r) =>
      r.replace('<td>730</td> <td>730</td>', '<td>1,730.5</td> <td>1,700</td>'),
    );
    const read = parseRsePrices(page('18 December 14:49 GMT+2', rows), NOW);
    expect(read.prices.BOK).toEqual({ close: 1730.5, previous: 1700 });
  });

  it('dates a December stamp read in January to the year before', () => {
    const read = parseRsePrices(
      page('31 December 14:49 GMT+2', FIVE),
      new Date('2027-01-02T09:00:00Z'),
    );
    expect(read.updated).toBe('2026-12-31T12:49:00.000Z');
  });

  it.each([
    ['a company is missing', page('18 December 14:49 GMT+2', FIVE.slice(0, -1)), /BLR/],
    ['there is no "Last updated" stamp', page('', FIVE).replace('Last updated - ', ''), /updated/i],
    ['the month is not a month', page('18 Decembre 14:49 GMT+2', FIVE), /month/i],
    [
      'a price is not a number',
      page(
        '18 December 14:49 GMT+2',
        FIVE.map((r) => r.replace('<td>218</td>', '<td>n/a</td>')),
      ),
      /MTNR/,
    ],
    [
      'a company appears twice',
      page('18 December 14:49 GMT+2', [...FIVE, row('MTN Rwanda PLC', 'MTNR', '219', '218')]),
      /twice/,
    ],
  ])('refuses the page when %s', (_, html, message) => {
    expect(() => parseRsePrices(html, NOW)).toThrow(message);
  });
});

describe('checkSnapshot', () => {
  const good = parseRsePrices(page('18 December 14:49 GMT+2', FIVE), NOW);
  const withBok = (close: number, previous: number) => ({
    ...good,
    prices: { ...good.prices, BOK: { close, previous } },
  });

  it('accepts what the RSE posted', () => {
    expect(() => checkSnapshot(good)).not.toThrow();
  });

  it.each([
    ['a price of zero', withBok(0, 730)],
    ['a negative price', withBok(-730, 730)],
    ['a day’s move past half the price: columns misread, not a market', withBok(1533000, 730)],
    ['a missing company', { ...good, prices: { BOK: good.prices.BOK } }],
    [
      'an unknown company',
      { ...good, prices: { ...good.prices, KCB: { close: 500, previous: 500 } } },
    ],
    ['a date that is not one', { ...good, updated: 'yesterday' }],
    ['a source that is not the RSE', { ...good, source: 'https://example.com/' }],
  ])('refuses %s', (_, snapshot) => {
    expect(() => checkSnapshot(snapshot)).toThrow();
  });

  it('refuses a close more than twice or under half the last one kept: a misread, not a day', () => {
    expect(() => checkSnapshot(withBok(1500, 1490), good)).toThrow(/BOK/);
    expect(() => checkSnapshot(withBok(740, 730), good)).not.toThrow();
  });
});

describe('withRetries', () => {
  // The RSE's server once took more than ten seconds to answer while building this (R107).
  it('tries again after a failure, up to three times in all', async () => {
    let calls = 0;
    const flaky = async () => {
      calls += 1;
      if (calls < 3) throw new Error(`try ${calls}`);
      return 'page';
    };
    await expect(withRetries(flaky, 3, 0)).resolves.toBe('page');
    expect(calls).toBe(3);
  });

  it('gives up after the last try with its error', async () => {
    let calls = 0;
    const down = async () => {
      calls += 1;
      throw new Error(`try ${calls}`);
    };
    await expect(withRetries(down, 3, 0)).rejects.toThrow('try 3');
    expect(calls).toBe(3);
  });
});

describe('the prices the site ships (src/content/rse-prices.json)', () => {
  const shipped = JSON.parse(
    readFileSync(new URL('../../src/content/rse-prices.json', import.meta.url), 'utf8'),
  );

  it('is a snapshot the reader would accept, read from the RSE', () => {
    expect(() => checkSnapshot(shipped)).not.toThrow();
    expect(shipped.source).toBe('https://rse.rw/equities-market');
  });

  it('dates the prices by the day in Kigali, where the market is', () => {
    expect(kigaliDate('2026-12-18T12:49:00.000Z')).toBe('2026-12-18');
    // Kigali is UTC+2 all year: 21:30 UTC is 23:30 there, 22:30 UTC is already the next day.
    expect(kigaliDate('2026-12-18T21:30:00.000Z')).toBe('2026-12-18');
    expect(kigaliDate('2026-12-18T22:30:00.000Z')).toBe('2026-12-19');
  });
});
