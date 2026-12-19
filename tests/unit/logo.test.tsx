import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { GiantWordmark } from '@/components/brand/GiantWordmark';
import { Logo } from '@/components/brand/Logo';

const icon = readFileSync(join(process.cwd(), 'src/app/icon.svg'), 'utf8');
// The favicon glyph (spec §19, R60): dot, L, dot. Daniel: "a smile if you tilt your head".
const glyph = (svg: string) => ({
  circles: [...svg.matchAll(/<circle[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"[^>]*r="([\d.]+)"/g)].map(
    (m) => m.slice(1, 4).join(','),
  ),
  path: svg.match(/<path[^>]*\sd="([^"]+)"/)?.[1],
  stroke: svg.match(/<path[^>]*stroke-width="([\d.]+)"/)?.[1],
});

it('is one image named Lynk, the mark and wordmark hidden inside it', () => {
  const out = html(<Logo variant="onLight" />);
  expect(out).toMatch(/^<span role="img" aria-label="Lynk"/);
  expect(out).toMatch(/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/);
  expect(out).toMatch(/<span aria-hidden="true"[^>]*>lynk<\/span>/);
});

it('draws the favicon glyph, dot-L-dot with no ring, so the nav logo smiles like the favicon', () => {
  const out = html(<Logo variant="onLight" />);
  expect(glyph(out)).toEqual(glyph(icon));
  expect(glyph(out).circles).toHaveLength(2);
  // Cropped to the glyph itself: head dot top-left to node dot bottom-right.
  expect(out).toContain('viewBox="13 12.5 38.5 38"');
});

it('keeps the brand green: green-500 on light, green-400 on dark, and no ring colours left', () => {
  const light = html(<Logo variant="onLight" />);
  const dark = html(<Logo variant="onDark" />);
  expect(light).toContain('fill-green-500');
  expect(light).toContain('stroke-green-500');
  expect(dark).toContain('fill-green-400');
  expect(dark).toContain('stroke-green-400');
  for (const out of [light, dark]) {
    expect(out).not.toMatch(/stroke-green-(300|600|700)/);
  }
});

it('draws the giant footer wordmark from the same mark, as decoration only', () => {
  const out = html(<GiantWordmark />);
  const root = out.match(/^<div [^>]*>/)![0];
  expect(root).toContain('aria-hidden="true"');
  expect(root).toContain('data-giant-wordmark');
  // The same smile as the nav logo and the favicon.
  expect(glyph(out)).toEqual(glyph(icon));
  expect(out).toMatch(/<span[^>]*>lynk<\/span>/);
  // Not a second "Lynk" image for screen readers: the nav logo is the one.
  expect(out).not.toContain('role="img"');
  expect(out).not.toContain('aria-label');
});

it('names its parts for the motion (R65): the head dot, the line, the node dot', () => {
  const out = html(<Logo variant="onLight" />);
  expect([...out.matchAll(/data-logo-part="(\w+)"/g)].map((m) => m[1])).toEqual([
    'head',
    'stroke',
    'node',
  ]);
  // The line measures 1, so a dash of 1 shifted by (1 - progress) draws exactly that share.
  expect(out).toMatch(/<path[^>]*pathLength="1"/);
});
