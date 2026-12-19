import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * The nav under a mouse (R87). Daniel: "I don't like the hover state where you have the
 * background color and it's transparent", then "maybe... an underline that animates from left to
 * right, kind of like keeping the same category as link". Subtle: a thin green line under the
 * words draws in from the left, and carries on out to the right when the mouse leaves.
 */
test.skip(({ isMobile }) => isMobile, 'hover needs a mouse');

const after = (l: Locator, prop: 'scale' | 'transformOrigin' | 'backgroundColor' | 'width') =>
  l.evaluate((el, p) => getComputedStyle(el, '::after')[p], prop);
const bg = (l: Locator) => l.evaluate((el) => getComputedStyle(el).backgroundColor);
const CLEAR = 'rgba(0, 0, 0, 0)';

const navLinks = (page: Page) => page.locator('#site-nav nav a');

async function expectDrawsOnHover(page: Page, link: Locator) {
  const line = link.locator('.nav-line');
  expect(await after(line, 'scale')).toBe('0 1');
  await link.hover();
  await expect.poll(() => after(line, 'scale')).toBe('1');
  // From the left: the line grows out of its left end.
  expect((await after(line, 'transformOrigin')).startsWith('0px')).toBe(true);
  // Under the words, as wide as they are, and no tinted box behind them.
  const words = (await line.boundingBox())!;
  expect(parseFloat(await after(line, 'width'))).toBeCloseTo(words.width, 0);
  expect(await bg(link)).toBe(CLEAR);
  // Leaving: it carries on out to the right.
  await page.mouse.move(2, 400);
  expect((await after(line, 'transformOrigin')).startsWith('0px')).toBe(false);
  await expect.poll(() => after(line, 'scale')).toBe('0 1');
}

test('each section link draws a line under its words, with no tinted box', async ({ page }) => {
  await page.goto('/en/privacy/');
  await expect(navLinks(page)).toHaveCount(5);
  for (const link of await navLinks(page).all()) await expectDrawsOnHover(page, link);
});

test('the language button answers the same way', async ({ page }) => {
  await page.goto('/en/privacy/');
  await expectDrawsOnHover(page, page.locator('#site-nav button[aria-controls]').first());
});

test('over the dark hero the line is a lighter green, and there is still no box', async ({
  page,
}) => {
  await page.goto('/en/privacy/');
  const light = await after(navLinks(page).first().locator('.nav-line'), 'backgroundColor');
  await page.goto('/en/');
  await expect(page.locator('#site-nav')).toHaveAttribute('data-tone', 'dark');
  const link = navLinks(page).first();
  await link.hover();
  await expect.poll(() => after(link.locator('.nav-line'), 'scale')).toBe('1');
  expect(await bg(link)).toBe(CLEAR);
  expect(await after(link.locator('.nav-line'), 'backgroundColor')).not.toBe(light);
});

test('in the language list, the line runs under the name, not the whole row', async ({ page }) => {
  await page.goto('/en/privacy/');
  const trigger = page.locator('#site-nav button[aria-controls]').first();
  await trigger.click();
  const item = page.locator(`#${await trigger.getAttribute('aria-controls')} a`).nth(2);
  const line = item.locator('.nav-line');
  await item.hover();
  await expect.poll(() => after(line, 'scale')).toBe('1');
  expect(await bg(item)).toBe(CLEAR);
  const row = (await item.boundingBox())!;
  const words = (await line.boundingBox())!;
  expect(words.width).toBeLessThan(row.width - 24);
});

test('under reduced motion the line simply appears', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/privacy/');
  const line = navLinks(page).first().locator('.nav-line');
  expect(await line.evaluate((el) => getComputedStyle(el, '::after').transitionDuration)).toBe(
    '0s',
  );
  await navLinks(page).first().hover();
  expect(await after(line, 'scale')).toBe('1');
  await context.close();
});
