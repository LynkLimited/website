import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import { sharePages } from '@/lib/seo/pages';

/**
 * Every page's share card is drawn and in public/og/ (`npm run og`): a 1200×630 JPEG, the size
 * Facebook, WhatsApp, LinkedIn and X show large, small enough for WhatsApp to load it.
 */
const PUBLIC = new URL('../../public/', import.meta.url).pathname;
const files = routing.locales.flatMap((l) => sharePages(l).map((p) => p.image.file));

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('share cards in public/og', () => {
  it.each(files)('%s is a 1200×630 JPEG under 300 KB', async (file) => {
    const path = join(PUBLIC, file);
    expect(existsSync(path), `${file} is missing: run npm run og`).toBe(true);
    const meta = await sharp(path).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 1200, 630]);
    expect(statSync(path).size).toBeLessThan(300_000);
  });

  it('holds no card that no page uses', () => {
    const present = walk(join(PUBLIC, 'og')).map((p) => relative(PUBLIC, p));
    expect(present.sort()).toEqual([...files].sort());
  });
});
