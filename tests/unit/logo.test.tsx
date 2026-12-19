import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Logo } from '@/components/brand/Logo';

const ring = (out: string) => out.match(/<circle[^>]*r="84"[^>]*>/)?.[0] ?? '';

it('is one image named Lynk, the mark and wordmark hidden inside it', () => {
  const out = html(<Logo variant="onLight" />);
  expect(out).toMatch(/^<span role="img" aria-label="Lynk"/);
  expect(out).toMatch(/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
  expect(out).toMatch(/<span aria-hidden="true"[^>]*>lynk<\/span>/);
});

it('crops the mark to its artwork and draws the ring first, so the L ends inside it', () => {
  const out = html(<Logo variant="onLight" />);
  expect(out).toContain('viewBox="37 29 323 313"');
  expect(ring(out)).toContain('stroke-width="28"');
  expect(out.indexOf('r="84"')).toBeLessThan(out.indexOf('<path'));
});

it('draws the ring in a visible tint of the mark green on light and on dark', () => {
  expect(ring(html(<Logo variant="onLight" />))).toContain('stroke-green-300');
  expect(ring(html(<Logo variant="onDark" />))).toContain('stroke-green-700');
  // The old ring was `stroke-line`, 1.24:1 on the page: the mark read as "i.".
  expect(html(<Logo variant="onLight" />)).not.toMatch(/class="[^"]*\bstroke-line\b/);
});
