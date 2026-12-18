import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contrast, readRootTokens } from './helpers/color';

const t = readRootTokens(readFileSync('src/styles/tokens.css', 'utf8'));
// Minimums sit ~0.1 under the plan's published ratios, so rounding can't fail them
// but a mis-copied token will.
it.each([
  ['green-950', 'green-500', 6.2],
  ['green-950', 'green-600', 4.5],
  ['green-700', 'bg', 4.8],
  ['green-700', 'surface', 4.5],
  ['green-800', 'green-100', 6.8],
  ['body', 'bg', 10.4],
  ['muted', 'bg', 5.1],
  ['muted', 'surface', 4.7],
  ['danger', '#ffffff', 5.2],
  ['warning', '#ffffff', 4.7],
  ['info', '#ffffff', 4.8],
  ['green-400', 'green-900', 5.9],
  ['green-200', 'green-900', 9.0],
])('%s on %s >= %s', (fg, bg, min) => {
  expect(contrast(t[fg] ?? fg, t[bg] ?? bg)).toBeGreaterThanOrEqual(min);
});
it('copies every plan token', () => {
  for (const k of [
    'green-50',
    'green-500',
    'green-950',
    'ink',
    'body',
    'muted',
    'line',
    'surface',
    'bg',
    'danger',
    'warning',
    'info',
  ])
    expect(t[k]).toMatch(/^\d+ \d+% \d+%$/);
});
