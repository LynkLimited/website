import { expect, test, type Page } from '@playwright/test';

/**
 * B3, part 2: Archivo replaces Satoshi across the whole site, as in the lab's version D that
 * Daniel chose (R58). Headings in Archivo 700 at 82% width, body text at full width, and the
 * phone numerals heavy and narrow (800 at 70%), like a sign-painter's figures.
 */

test('Archivo loads, and no Satoshi file is ever requested (B3)', async ({ page }) => {
  const fonts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'font') fonts.push(r.url());
  });
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    const family = getComputedStyle(document.body).fontFamily.split(',')[0];
    return ['400', '700', '800'].map((w) => document.fonts.check(`${w} 16px ${family}`));
  });
  expect(loaded).toEqual([true, true, true]);
  expect(fonts.some((u) => /satoshi/i.test(u))).toBe(false);
  // One variable file serves every weight and width.
  expect(new Set(fonts.filter((u) => u.endsWith('.woff2'))).size).toBe(1);
});

test('headings speak in Archivo 700 at 82% width; body text at full width', async ({ page }) => {
  await page.goto('/en/');
  const h1 = page.locator('#top h1');
  await expect(h1).toHaveCSS('font-weight', '700');
  await expect(h1).toHaveCSS('font-stretch', '82%');
  const h2 = page.locator('main section h2').first();
  await expect(h2).toHaveCSS('font-weight', '700');
  await expect(h2).toHaveCSS('font-stretch', '82%');
  await expect(page.locator('body')).toHaveCSS('font-stretch', '100%');
  // The legal pages' titles match.
  await page.goto('/en/privacy/');
  await expect(page.locator('main h1')).toHaveCSS('font-weight', '700');
  await expect(page.locator('main h1')).toHaveCSS('font-stretch', '82%');
});

for (const [locale, width, size] of [
  ['en', 1440, '80px'],
  ['en', 360, '44px'],
  // French 36→62px, not the lab's 38→64: Daniel's longer copy keeps "Épargnez, investissez" on
  // one line, so the h1 stays at four lines and the button in the first screen (R75).
  ['fr', 1440, '62px'],
  ['fr', 360, '36px'],
] as const) {
  test(`the hero h1 is ${size} in ${locale} at ${width}px, tight but never cramped`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`http://localhost:4173/${locale}/`);
    const h1 = page.locator('#top h1');
    await expect(h1).toHaveCSS('font-size', size);
    const t = await h1.evaluate((el) => {
      const c = getComputedStyle(el);
      return { ls: parseFloat(c.letterSpacing) / parseFloat(c.fontSize) };
    });
    // Tracking: -0.015em, well above the -0.04em floor.
    expect(t.ls).toBeCloseTo(-0.015, 3);
    await context.close();
  });
}

test('no heading anywhere tracks tighter than -0.04em', async ({ page }) => {
  await page.goto('/en/');
  const worst = await page.evaluate(() =>
    Math.min(
      ...[...document.querySelectorAll('h1, h2, h3')].map((el) => {
        const c = getComputedStyle(el);
        const ls = c.letterSpacing === 'normal' ? 0 : parseFloat(c.letterSpacing);
        return ls / parseFloat(c.fontSize);
      }),
    ),
  );
  expect(worst).toBeGreaterThanOrEqual(-0.04);
});

test('the phone numerals are heavy and narrow: 800 at 70% width, tabular, 34 to 46px', async ({
  browser,
}) => {
  // 9.5vw between the floor and the ceiling: 34px up to 357px wide, 46px from 484px.
  for (const [width, size] of [
    [320, 34],
    [1440, 46],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const field = page.locator('#waitlist-hero input[type="tel"]');
    await expect(field).toHaveCSS('font-weight', '800');
    await expect(field).toHaveCSS('font-stretch', '70%');
    await expect(field).toHaveCSS('font-variant-numeric', /tabular-nums/);
    await expect(field).toHaveCSS('font-size', `${size}px`);
    const chip = page.locator('#waitlist-hero [id$="-prefix"]');
    await expect(chip).toHaveCSS('font-weight', '800');
    await expect(chip).toHaveCSS('font-stretch', '70%');
    await context.close();
  }
});

/** The placeholder's own width, drawn in the placeholder's own font, against the field's room. */
const placeholderFit = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    const field = document.querySelector<HTMLInputElement>('#waitlist-hero input[type="tel"]')!;
    const ph = getComputedStyle(field, '::placeholder');
    const probe = document.createElement('span');
    for (const p of [
      'fontFamily',
      'fontSize',
      'fontWeight',
      'fontStretch',
      'letterSpacing',
      'fontVariantNumeric',
    ] as const) {
      probe.style[p] = ph[p];
    }
    probe.style.position = 'absolute';
    probe.style.whiteSpace = 'pre';
    probe.textContent = field.placeholder;
    document.body.append(probe);
    const text = probe.getBoundingClientRect().width;
    probe.remove();
    const c = getComputedStyle(field);
    const room = field.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    return { text, room };
  });

for (const locale of ['en', 'fr', 'rw']) {
  test(`the example number fits whole in its field at 320px, in ${locale}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 640 } });
    const page = await context.newPage();
    await page.goto(`http://localhost:4173/${locale}/`);
    const { text, room } = await placeholderFit(page);
    expect(text).toBeLessThanOrEqual(room);
    await context.close();
  });
}

test('the wordmark is set in the page font, Archivo, as in the lab', async ({ page }) => {
  await page.goto('/en/');
  const word = page.locator('#site-nav').getByText('lynk', { exact: true }).first();
  await expect(word).toHaveCSS('font-family', /^archivo/i);
});
