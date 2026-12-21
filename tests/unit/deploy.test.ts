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

/**
 * GitHub Pages (R103). Daniel: "make the repo public and then host on Github pages". A push to
 * main builds the live site under the folder GitHub gives it and deploys it.
 */
describe('GitHub Pages workflow (.github/workflows/pages.yml)', () => {
  const flow = read('.github/workflows/pages.yml');

  it('deploys from main only, one deployment at a time', () => {
    expect(flow).toMatch(/push:\s*\n\s+branches: \[main\]/);
    expect(flow).toMatch(/concurrency:\s*\n\s+group: pages/);
  });

  it('builds under the folder GitHub serves the site from, with the real waitlist', () => {
    expect(flow).toContain('NEXT_PUBLIC_BASE_PATH: ${{ steps.pages.outputs.base_path }}');
    expect(flow).toContain(
      'NEXT_PUBLIC_WAITLIST_ENDPOINT: ${{ vars.NEXT_PUBLIC_WAITLIST_ENDPOINT }}',
    );
    expect(flow).not.toContain('LYNK_PREVIEW');
  });

  it("links pages and share cards to GitHub's own address for the site", () => {
    expect(flow).toContain('NEXT_PUBLIC_SITE_URL: ${{ steps.pages.outputs.base_url }}');
  });

  it("reads the day's closing prices from the RSE before each build, every weekday after the close", () => {
    // R107. The RSE trades 09:00-12:00 Kigali time and posts its closes in the afternoon: the
    // site redeploys at 15:30 Kigali (13:30 UTC), Monday to Friday, with that day's prices.
    expect(flow).toMatch(/schedule:\s*\n\s+- cron: '30 13 \* \* 1-5'/);
    const read = flow.indexOf('run: node scripts/rse-prices.mjs');
    expect(read).toBeGreaterThan(0);
    expect(read).toBeLessThan(flow.indexOf('run: npm run build'));
  });

  it('refuses to deploy a build with a path outside that folder', () => {
    expect(flow).toContain('node scripts/check-base-path.mjs out "$BASE_PATH"');
    expect(flow).toContain('path: out');
  });

  it('runs every action at a fixed commit, and only the deploy job can publish', () => {
    const uses = [...flow.matchAll(/uses: (\S+)/g)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThanOrEqual(5);
    for (const u of uses) expect(u).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/);
    expect(flow).toMatch(/^permissions: \{\}$/m);
    const [build, deploy] = flow.split(/^  deploy:$/m);
    expect(build).not.toMatch(/pages: write|id-token: write/);
    expect(deploy).toMatch(/pages: write/);
    expect(deploy).toMatch(/id-token: write/);
  });
});
