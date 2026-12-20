// After a GitHub Pages build (R103): every root path a built page or stylesheet asks the browser
// for must sit under the base path, or it 404s on lynklimited.github.io/website/.
//   node scripts/check-base-path.mjs out /website
// Exits 1 and lists each stray path. tests/unit/base-path.test.ts covers strayPaths.
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ATTR = /\b(?:href|src|action|poster)=(["'])(.*?)\1/g;
const SRCSET = /\b(?:srcset|imagesrcset)=(["'])(.*?)\1/gi;
const REFRESH = /\bcontent=(["'])\d+;\s*url=(.*?)\1/gi;
const CSS_URL = /url\(\s*(["']?)(.*?)\1\s*\)/g;

/**
 * Root paths in `text` (HTML or CSS) outside `base`, in the order they appear. Full URLs, `//host`
 * paths, fragments and relative paths are not root paths. With no base path nothing is stray.
 * @param {string} text
 * @param {string} base
 * @returns {string[]}
 */
export function strayPaths(text, base) {
  if (!base) return [];
  /** @type {{ at: number, url: string }[]} */
  const found = [];
  const add = (/** @type {number} */ at, /** @type {string} */ raw) => {
    const url = raw.trim();
    const root = url.startsWith('/') && !url.startsWith('//');
    if (root && url !== base && !url.startsWith(`${base}/`)) found.push({ at, url });
  };
  for (const m of text.matchAll(ATTR)) add(m.index, m[2]);
  for (const m of text.matchAll(SRCSET)) {
    for (const part of m[2].split(',')) add(m.index, part.trim().split(/\s+/)[0]);
  }
  for (const m of text.matchAll(REFRESH)) add(m.index, m[2]);
  for (const m of text.matchAll(CSS_URL)) add(m.index, m[2]);
  return found.sort((a, b) => a.at - b.at).map((f) => f.url);
}

/** @param {string} dir @returns {Generator<string>} */
function* pagesAndStyles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pagesAndStyles(path);
    else if (['.html', '.css'].includes(extname(path))) yield path;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dir, base = ''] = process.argv.slice(2);
  if (!dir) {
    console.error('usage: node scripts/check-base-path.mjs <built dir> <base path>');
    process.exit(2);
  }
  let files = 0;
  let stray = 0;
  for (const file of pagesAndStyles(dir)) {
    files += 1;
    for (const url of strayPaths(readFileSync(file, 'utf8'), base)) {
      stray += 1;
      console.error(`${file}: ${url}`);
    }
  }
  console.log(`check-base-path: ${files} pages and stylesheets, ${stray} paths outside "${base}"`);
  process.exit(files === 0 || stray > 0 ? 1 : 0);
}
