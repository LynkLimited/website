import { existsSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Picture } from '@/components/ui/Picture';
import { images, type ImageName } from '@/content/images';

const names = Object.keys(images) as ImageName[];

it('records every image: its page, its author, its licence and a status (Task 9)', () => {
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) {
    const img = images[name];
    expect(img.source, name).toMatch(/^https:\/\/unsplash\.com\/photos\/[\w-]+$/);
    expect(img.author, name).not.toBe('');
    expect(img.licence, name).toBe('Unsplash License');
    expect(['placeholder', 'final'], name).toContain(img.status);
  }
});

it('carries the hero three moments, and no longer the Park25 couple (R74)', () => {
  expect(names).toEqual(expect.arrayContaining(['hero-circle', 'hero-invest', 'hero-events']));
  expect(names).not.toContain('hero-park25');
});

it('carries the sections photos: circles, save, invest and the three going-out moments (R76)', () => {
  expect(names).toEqual(
    expect.arrayContaining([
      'circles-table',
      'save-phone',
      'invest-office',
      'goout-concert',
      'goout-match',
      'goout-festival',
    ]),
  );
});

it('carries a photo for Security and one for the FAQ (R77)', () => {
  expect(names).toEqual(expect.arrayContaining(['security-phone', 'faq-talk']));
});

it('has an AVIF and a WebP at 480, 960 and 1440, never wider than the original', () => {
  for (const name of names) {
    const img = images[name];
    expect(img.widths).toEqual([480, 960, 1440].filter((w) => w <= img.width));
    for (const w of img.widths) {
      for (const ext of ['avif', 'webp']) {
        expect(existsSync(`public/images/${name}-${w}.${ext}`), `${name}-${w}.${ext}`).toBe(true);
      }
    }
    expect(existsSync(`assets-src/images/${name}.jpg`), name).toBe(true);
  }
});

it('names every image, its author and its page in docs/assets.md', () => {
  const doc = readFileSync('docs/assets.md', 'utf8');
  for (const name of names) {
    expect(doc).toContain(name);
    expect(doc).toContain(images[name].author);
    expect(doc).toContain(images[name].source);
  }
});

it('serves a picture: AVIF first, then WebP, with the size fixed so nothing shifts', () => {
  const name = names[0];
  const img = images[name];
  const out = html(createElement(Picture, { name, alt: 'A photo', sizes: '100vw' }));
  const avif = out.indexOf('type="image/avif"');
  const webp = out.indexOf('type="image/webp"');
  expect(avif).toBeGreaterThan(-1);
  expect(webp).toBeGreaterThan(avif);
  for (const w of img.widths) expect(out).toContain(`/images/${name}-${w}.avif ${w}w`);
  expect(out).toContain(`width="${img.width}"`);
  expect(out).toContain(`height="${img.height}"`);
  expect(out).toContain('alt="A photo"');
  expect(out).toContain('loading="lazy"');
  expect(out).toContain('decoding="async"');
  const first = html(createElement(Picture, { name, alt: '', sizes: '100vw', priority: true }));
  expect(first).toContain('loading="eager"');
  expect(first).toMatch(/fetchpriority="high"/i);
});
