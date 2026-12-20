import { expect, test, type Page } from '@playwright/test';

/**
 * In-page links glide (R89). Daniel: "when we click a link that is an anchor, can we smooth scroll
 * to that point rather than just appearing?" Only once the page has loaded, so arriving at a
 * /#section link lands straight there; under reduced motion every jump stays instant.
 */

const y = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
/** Where the browser puts a section: its top less its scroll margin (the nav and a gap). */
const landing = (page: Page, id: string) =>
  page.evaluate((id) => {
    const el = document.getElementById(id)!;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    return Math.round(el.getBoundingClientRect().top + window.scrollY - margin);
  }, id);

test('a link to a section glides there, passing through the page on the way', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('html[data-smooth-scroll]').waitFor({ state: 'attached' });
  const target = await landing(page, 'circles');
  // The Circles card in the bento is one link to #circles, on a phone and a desktop alike.
  const card = page.locator('#features li[data-card="circles"] [data-card-photo]');
  await card.scrollIntoViewIfNeeded();
  const start = await y(page);
  // The card's link covers the photo, so click where a person would: the middle of the photo.
  const b = (await card.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(80);
  const midway = await y(page);
  expect(midway).toBeGreaterThan(start);
  expect(midway).toBeLessThan(target - 40);
  await expect.poll(() => y(page), { timeout: 4000 }).toBe(target);
  await expect(page).toHaveURL(/#circles$/);
});

test('arriving at a /#section link lands straight there, without a glide', async ({ page }) => {
  await page.goto('/en/#security');
  expect(Math.abs((await y(page)) - (await landing(page, 'security')))).toBeLessThanOrEqual(2);
});

test('under reduced motion a section link jumps at once', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/');
  await page.waitForLoadState('load');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  );
  await page.evaluate(() => {
    location.hash = '#faq';
  });
  await page.waitForTimeout(50);
  expect(await y(page)).toBe(await landing(page, 'faq'));
  await context.close();
});

test('the skip link still takes keyboard focus to the main content', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('html[data-smooth-scroll]').waitFor({ state: 'attached' });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
