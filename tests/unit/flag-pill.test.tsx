import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { FlagRW } from '@/components/brand/FlagRW';
import { Pill } from '@/components/ui/Pill';

it('draws a decorative round Rwanda flag at the requested size', () => {
  const out = html(<FlagRW size={20} />);
  expect(out).toMatch(/^<svg[^>]*data-flag="rw"/);
  const svg = out.match(/^<svg[^>]*>/)![0];
  expect(svg).toContain('aria-hidden="true"');
  expect(svg).toContain('focusable="false"');
  expect(svg).toContain('width="20"');
  expect(svg).toContain('height="20"');
  // Never announced, never titled.
  expect(out).not.toMatch(/<title|role="img"|aria-label/);
});

it('uses the flag colours: sky blue, yellow, green and the golden sun', () => {
  const out = html(<FlagRW size={24} />).toUpperCase();
  for (const colour of ['#00A1DE', '#FAD201', '#20603D', '#E5BE01']) {
    expect(out).toContain(colour);
  }
});

it('gives the sun 24 rays', () => {
  const out = html(<FlagRW size={24} />);
  const points = out
    .match(/<polygon[^>]*points="([^"]+)"/)![1]
    .trim()
    .split(/\s+/);
  // 24 ray tips and 24 notches between them.
  expect(points).toHaveLength(48);
});

it('declares no ids, so any number of flags can share a page', () => {
  expect(html(<FlagRW size={24} />)).not.toMatch(/\sid="/);
});

it('puts the pill icon before its text, and keeps the pill a plain paragraph without one', () => {
  const withIcon = html(<Pill icon={<FlagRW size={18} />}>Coming soon in Rwanda</Pill>);
  expect(withIcon.indexOf('data-flag="rw"')).toBeGreaterThan(-1);
  expect(withIcon.indexOf('data-flag="rw"')).toBeLessThan(withIcon.indexOf('Coming soon'));
  const plain = html(<Pill>Coming soon in Rwanda</Pill>);
  expect(plain).toMatch(/^<p[^>]*>/);
  expect(plain).not.toContain('<svg');
});
