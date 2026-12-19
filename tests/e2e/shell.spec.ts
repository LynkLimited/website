import { expect, test } from '@playwright/test';

const sectionIds = [
  'top',
  'features',
  'circles',
  'invest',
  'save',
  'go-out',
  'how-it-works',
  'security',
  'faq',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/en/');
});

// Below 1344px the rail (1200 + 2 × 48) would put its rules on the window edge.
for (const width of [1024, 1280, 1343, 1344, 1440, 1920]) {
  test(`rail rules show from 1344px up only (${width}px)`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('/en/');
    const display = await page.evaluate(() =>
      ['::before', '::after'].map(
        (p) => getComputedStyle(document.querySelector('main .rail')!, p).display,
      ),
    );
    expect(display).toEqual(width >= 1344 ? ['block', 'block'] : ['none', 'none']);
    // The bar never draws its own rules over the page's, whatever the width.
    const nav = await page.evaluate(
      () => getComputedStyle(document.querySelector('#site-nav .rail')!, '::before').display,
    );
    expect(nav).toBe('none');
    await context.close();
  });
}

test('one rule token feeds every line, quieter on the dark footer', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('/en/');
  const colours = await page.evaluate(() => {
    const before = (el: Element) => getComputedStyle(el, '::before').backgroundColor;
    return {
      lightRail: before(document.querySelector('#features .rail')!),
      lightHairline: before(document.querySelector('#features')!),
      darkRail: before(document.querySelector('#site-footer .rail')!),
      darkRule: getComputedStyle(document.querySelector('#site-footer [data-footer-rule]')!)
        .borderTopColor,
    };
  });
  // --line (#DDE4E0) at 60%; on green-950, green-50 at 10%.
  expect(colours).toEqual({
    lightRail: 'rgba(221, 228, 224, 0.6)',
    lightHairline: 'rgba(221, 228, 224, 0.6)',
    darkRail: 'rgba(238, 252, 246, 0.1)',
    darkRule: 'rgba(238, 252, 246, 0.1)',
  });
  await context.close();
});

test('sections land below the nav, whatever its height', async ({ page }) => {
  const margin = await page.evaluate(
    () => getComputedStyle(document.getElementById('save')!).scrollMarginTop,
  );
  const nav = await page.evaluate(() => document.getElementById('site-nav')!.offsetHeight);
  expect(margin).toBe(`${nav + 16}px`);
});

test('the favicon tile and the 180px apple icon ship in the build and are linked', async ({
  page,
  request,
}) => {
  const icon = page.locator('head link[rel="icon"]');
  const apple = page.locator('head link[rel="apple-touch-icon"]');
  await expect(icon).toHaveCount(1);
  await expect(apple).toHaveCount(1);
  await expect(icon).toHaveAttribute('type', 'image/svg+xml');
  await expect(apple).toHaveAttribute('sizes', '180x180');

  const svg = await request.get((await icon.getAttribute('href'))!);
  expect(svg.status()).toBe(200);
  const text = await svg.text();
  // A green tile with the dot-L-dot glyph and no ring (a ring cannot survive 16px).
  expect(text).toMatch(/<rect[^>]*fill="#14B876"/);
  expect(text).toContain('#09251A');
  expect(text.match(/<circle/g)).toHaveLength(2);

  const png = await request.get((await apple.getAttribute('href'))!);
  expect(png.status()).toBe(200);
  expect(png.headers()['content-type']).toContain('image/png');
  const bytes = await png.body();
  // PNG signature, then IHDR: width and height are big-endian at bytes 16 and 20.
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([180, 180]);
});

test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('every section id exists exactly once', async ({ page }) => {
  for (const id of sectionIds) await expect(page.locator(`section#${id}`)).toHaveCount(1);
  await expect(page.locator('section#social-proof')).toHaveCount(0);
  // The final CTA is gone (R52).
  await expect(page.locator('#join')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('the logo is visible', async ({ page }) => {
  await expect(page.getByRole('img', { name: 'Lynk' }).first()).toBeVisible();
});

test('component CSS sits in the components layer so utilities can override it', async ({
  page,
}) => {
  const layers = await page.evaluate(() => {
    const found: string[] = [];
    const walk = (rules: CSSRuleList, layer: string) => {
      for (const r of Array.from(rules)) {
        if (r instanceof CSSLayerBlockRule) walk(r.cssRules, r.name);
        else if (
          r instanceof CSSStyleRule &&
          /^\.(rail|section|section-pad|dot-grid)$/.test(r.selectorText)
        )
          found.push(`${r.selectorText}@${layer}`);
        else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, layer);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules, '');
    return found;
  });
  expect(layers).toContain('.rail@components');
  expect(layers).toContain('.section@components');
  expect(layers).toContain('.section-pad@components');
  expect(layers.filter((l) => l.endsWith('@'))).toEqual([]);
});
