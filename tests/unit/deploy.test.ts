import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Cloudflare Pages (R102). Daniel: host the site from a private repo, built from main, live with
 * the real waitlist, at the address Cloudflare assigns. Pages reads `.node-version` for the build
 * and `public/_headers` (copied into out/) for the response headers.
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** The header lines under one path pattern in a `_headers` file. */
function rules(file: string, pattern: string): string[] {
  const lines = file.split('\n');
  const at = lines.findIndex((l) => l.trim() === pattern);
  if (at < 0) return [];
  const out: string[] = [];
  for (const l of lines.slice(at + 1)) {
    if (!/^\s+\S/.test(l)) break;
    out.push(l.trim());
  }
  return out;
}

describe('Cloudflare Pages build', () => {
  it('builds on the Node version the site is tested on', () => {
    expect(read('.node-version').trim()).toBe('24');
  });
});

describe('Cloudflare Pages headers (public/_headers)', () => {
  const file = read('public/_headers');

  it('every page: no framing (the form), no type sniffing, a quiet referrer, no device access', () => {
    expect(rules(file, '/*')).toEqual(
      expect.arrayContaining([
        'X-Frame-Options: DENY',
        'X-Content-Type-Options: nosniff',
        'Referrer-Policy: strict-origin-when-cross-origin',
        'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
      ]),
    );
  });

  it('hashed build files are cached for a year: their names change when they do', () => {
    expect(rules(file, '/_next/static/*')).toContain(
      'Cache-Control: public, max-age=31536000, immutable',
    );
  });
});
