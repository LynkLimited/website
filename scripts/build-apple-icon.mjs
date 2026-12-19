// Renders src/app/apple-icon.png (180 × 180) from the favicon tile in src/app/icon.svg.
// iOS rounds the corners of home-screen icons itself, so the tile's own rounding is dropped first.
// Run after changing the favicon: node scripts/build-apple-icon.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SIZE = 180;
const source = fileURLToPath(new URL('../src/app/icon.svg', import.meta.url));
const target = fileURLToPath(new URL('../src/app/apple-icon.png', import.meta.url));

const svg = readFileSync(source, 'utf8');
const square = svg.replace(/(<rect\b[^>]*?)\s+rx="[^"]*"/, '$1');
if (square === svg) throw new Error('icon.svg: expected a rounded <rect> tile');

// The tile is drawn on a 64-unit viewBox (64 px at 72 dpi): render at twice the size, then reduce.
await sharp(Buffer.from(square), { density: ((SIZE * 2) / 64) * 72 })
  .resize(SIZE, SIZE)
  // The square tile is fully opaque; iOS shows transparency as black, so ship no alpha at all.
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(target);

console.log(`wrote ${target}`);
