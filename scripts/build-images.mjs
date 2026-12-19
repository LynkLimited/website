// Task 9: re-encode every original in assets-src/images into public/images as AVIF (q55) and
// WebP (q72) at 480, 960 and 1440px wide, skipping any width above the original. Run it after
// adding or replacing a photo: `node scripts/build-images.mjs`. Record the photo in
// src/content/images.ts and docs/assets.md (tests/unit/images.test.ts checks both).
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'assets-src/images';
const OUT = 'public/images';
const WIDTHS = [480, 960, 1440];

await mkdir(OUT, { recursive: true });
for (const file of (await readdir(SRC)).sort()) {
  const ext = path.extname(file).toLowerCase();
  if (ext !== '.jpg' && ext !== '.png') continue;
  const name = path.basename(file, ext);
  const input = path.join(SRC, file);
  const { width } = await sharp(input).metadata();
  for (const w of WIDTHS.filter((w) => w <= width)) {
    // Metadata is never copied: no camera, place or time leaves this repo.
    const base = sharp(input).resize({ width: w });
    await base
      .clone()
      .avif({ quality: 55 })
      .toFile(path.join(OUT, `${name}-${w}.avif`));
    await base
      .clone()
      .webp({ quality: 72 })
      .toFile(path.join(OUT, `${name}-${w}.webp`));
    console.log(`${name}-${w}.{avif,webp}`);
  }
}
