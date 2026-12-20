// Draws every page's share card (1200×630 JPEG) into public/og/, from assets-src/og/cards.json.
//
//   npm run og      refreshes cards.json from the pages' copy, then runs this
//
// Each card is an HTML page drawn by Playwright's Chromium in the site's own Archivo, logo, mark,
// colours and photos, then encoded by sharp. Cards no page uses any more are deleted. The file
// names come from src/lib/seo/pages.ts (a hash of what each card shows), so this never names one.
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => join(ROOT, ...p);
const WIDTH = 1200;
const HEIGHT = 630;

const cards = JSON.parse(readFileSync(at('assets-src/og/cards.json'), 'utf8'));

const dataUri = (type, buffer) => `data:${type};base64,${buffer.toString('base64')}`;
const FONT = dataUri(
  'font/woff2',
  readFileSync(
    at('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'),
  ),
);
// The press logo has room around it; trimmed, its height is the logo's own.
const LOGO = dataUri(
  'image/png',
  await sharp(at('public/press/lynk-logo-white.png')).trim().toBuffer(),
);
const MARK = readFileSync(at('public/press/lynk-mark.svg'), 'utf8').replace(
  /<title>.*?<\/title>/,
  '',
);
const ICON = readFileSync(at('src/app/icon.svg'), 'utf8');

// The hero's crops (Hero.tsx), so its people keep their heads; the rest sit a little high.
const CROP = { 'hero-circle': '50% 12%', 'hero-invest': '50% 25%', 'hero-events': '52% 50%' };
const photos = new Map();
async function photo(name) {
  if (!photos.has(name)) {
    const jpeg = await sharp(at(`assets-src/images/${name}.jpg`))
      .resize({ width: 960, height: 960, fit: 'inside' })
      .jpeg({ quality: 88 })
      .toBuffer();
    photos.set(name, dataUri('image/jpeg', jpeg));
  }
  return photos.get(name);
}

const escape = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

async function panel(card) {
  const img = async (name, extra = '') =>
    `<div class="photo" ${extra}><img src="${await photo(name)}" style="object-position:${CROP[name] ?? '50% 40%'}" alt=""></div>`;
  const n = card.photos.length;
  if (n === 0) return `<div class="panel mark">${ICON}</div>`;
  if (n === 1) return `<div class="panel one">${await img(card.photos[0])}</div>`;
  if (n === 3) {
    // The hero's three moments, with Lynk where they meet (R100).
    const [a, b, c] = card.photos;
    return `<div class="panel three">${await img(a, 'style="grid-column:span 2"')}${await img(b)}${await img(c)}<div class="hub">${MARK}</div></div>`;
  }
  const cells = await Promise.all(card.photos.map((p) => img(p)));
  return `<div class="panel grid">${cells.join('')}</div>`;
}

async function html(card) {
  const length = card.title.length + (card.muted?.length ?? 0);
  const size = length <= 24 ? 92 : length <= 48 ? 76 : length <= 70 ? 64 : length <= 95 ? 56 : 48;
  return `<!doctype html><html lang="${card.locale}"><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url(${FONT}) format('woff2');font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box;margin:0}
html,body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden}
body{background:hsl(156 60% 9%);color:#fff;font-family:Archivo,sans-serif;-webkit-font-smoothing:antialiased}
.card{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:56px;height:100%;padding:60px 60px 60px 72px}
.words{display:flex;flex-direction:column;justify-content:space-between;min-height:0;overflow:hidden}
.logo{height:44px;width:auto;align-self:flex-start}
.kicker{display:flex;align-items:center;gap:12px;font-size:24px;font-weight:500;color:hsl(156 64% 82%);margin-bottom:22px}
.kicker::before{content:'';width:10px;height:10px;border-radius:50%;background:hsl(156 62% 52%)}
h1{font-weight:700;font-stretch:82%;font-size:${size}px;line-height:1.04;letter-spacing:-0.015em;text-wrap:balance}
h1 span{display:block;color:hsl(156 70% 96% / .65)}
.sub{margin-top:22px;font-size:26px;line-height:1.38;color:hsl(156 70% 96% / .8);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;text-wrap:pretty}
.panel{position:relative;height:100%;border-radius:28px;overflow:hidden}
.panel .photo{position:relative;overflow:hidden;border-radius:20px;background:hsl(156 64% 15%)}
.panel img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.one{border-radius:28px}.one .photo{height:100%;border-radius:28px}
.three{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.15fr 1fr;gap:10px;border-radius:0;overflow:visible}
.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px;border-radius:0;overflow:visible}
.hub{position:absolute;left:50%;top:calc((100% - 10px) * 1.15 / 2.15 + 5px);transform:translate(-50%,-50%);width:76px;height:76px;border-radius:20px;background:#fff;display:grid;place-items:center;box-shadow:0 8px 24px hsl(156 60% 9% / .5)}
.hub svg{width:44px;height:auto}
.mark{display:grid;place-items:center;background:hsl(156 64% 15%)}
.mark svg{width:220px;height:220px;border-radius:48px}
</style></head><body><div class="card">
<div class="words">
  <img class="logo" src="${LOGO}" alt="Lynk">
  <div class="text">
    ${card.kicker ? `<p class="kicker">${escape(card.kicker)}</p>` : ''}
    <h1>${escape(card.title)}${card.muted ? `<span>${escape(card.muted)}</span>` : ''}</h1>
    ${card.sub ? `<p class="sub">${escape(card.sub)}</p>` : ''}
  </div>
</div>
${await panel(card)}
</div></body></html>`;
}

/** Shrinks the title until the words fit their column: long titles in long languages. */
async function fitTitle(page) {
  await page.evaluate(() => {
    const words = document.querySelector('.words');
    const h1 = document.querySelector('h1');
    let size = parseFloat(getComputedStyle(h1).fontSize);
    while (words.scrollHeight > words.clientHeight && size > 36) {
      size -= 2;
      h1.style.fontSize = `${size}px`;
    }
  });
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
});
const written = new Set();
try {
  for (const card of cards) {
    await page.setContent(await html(card), { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await fitTitle(page);
    const png = await page.screenshot({ type: 'png' });
    const out = at('public', card.file);
    mkdirSync(dirname(out), { recursive: true });
    // 4:4:4 keeps the type's edges clean on the green; mozjpeg keeps the file small.
    const jpeg = await sharp(png)
      .jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toBuffer();
    writeFileSync(out, jpeg);
    written.add(relative(at('public'), out));
    console.log(`${card.file}  ${Math.round(jpeg.length / 1024)} KB`);
  }
} finally {
  await browser.close();
}

// Cards no page uses any more.
const walk = (dir) =>
  readdirSync(dir).flatMap((n) =>
    statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)],
  );
for (const file of walk(at('public/og'))) {
  const rel = relative(at('public'), file);
  if (!written.has(rel)) {
    rmSync(file);
    console.log(`removed ${rel}`);
  }
}
