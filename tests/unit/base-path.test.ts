import { describe, expect, it } from 'vitest';
import { assertBasePath, joinBase } from '@/lib/base-path';
import { strayPaths } from '../../scripts/check-base-path.mjs';

/**
 * GitHub Pages (R103) serves this repo's site under a folder, lynklimited.github.io/website/, so
 * every path the browser fetches must start with /website. next/link adds it by itself; image
 * sources, plain <a> links and the root redirect are written by hand and go through joinBase.
 */
describe('base path', () => {
  it('is empty at a domain root, or one folder after a slash', () => {
    expect(assertBasePath(undefined)).toBe('');
    expect(assertBasePath('')).toBe('');
    expect(assertBasePath('/website')).toBe('/website');
    expect(assertBasePath('/lynk-site_2')).toBe('/lynk-site_2');
  });

  it.each([
    'website',
    '/website/',
    '/',
    '//evil.example',
    'https://x.example',
    '/a b',
    '/a/b',
    '/..',
    '/a"b',
  ])('refuses %j: Next inlines it into every page', (value) => {
    expect(() => assertBasePath(value)).toThrow(/NEXT_PUBLIC_BASE_PATH/);
  });

  it('goes in front of a root path, and changes nothing without one', () => {
    expect(joinBase('/website', '/images/a.webp')).toBe('/website/images/a.webp');
    expect(joinBase('/website', '/en/')).toBe('/website/en/');
    expect(joinBase('', '/images/a.webp')).toBe('/images/a.webp');
  });
});

describe('the build check: root paths in the built HTML and CSS that miss the base path', () => {
  const html = `<link rel="icon" href="/website/icon.svg"><script src="/_next/static/a.js"></script>
<img src="/images/a.webp" srcset="/website/images/a-640.webp 640w, /images/a-960.webp 960w">
<a href="#faq">x</a><a href="https://x.example/">y</a><a href="mailto:a@b.c">m</a><a href="//cdn.example/x">p</a>
<meta http-equiv="refresh" content="0;url=/en/"><a href="/website/en/">ok</a><a href="/websitex/">near</a>
<form action="https://api.example/join"></form><a href="/website">base</a>`;

  it('lists each one, in page order, and nothing else', () => {
    expect(strayPaths(html, '/website')).toEqual([
      '/_next/static/a.js',
      '/images/a.webp',
      '/images/a-960.webp',
      '/en/',
      '/websitex/',
    ]);
  });

  it('reads CSS url(), quoted or not', () => {
    const css = `a{background:url(/images/x.png)}b{background:url("/website/y.png")}c{mask:url('/z.svg')}`;
    expect(strayPaths(css, '/website')).toEqual(['/images/x.png', '/z.svg']);
  });

  it('with no base path, no root path is stray', () => {
    expect(strayPaths(html, '')).toEqual([]);
  });
});
