import { expect, test } from '@playwright/test';

// R76: Save and Tickets (Go out until R81) in the hero's grammar (photos, icons, the route line).

test.describe('Save', () => {
  test("the plan's headline with Daniel's grey line, and no fund wording or return figures", async ({
    page,
  }) => {
    await page.goto('/en/');
    const s = page.locator('#save');
    await expect(s.getByRole('heading', { level: 2 })).toHaveAccessibleName(
      'Savings that work while you sleep. Automatic saving, daily, weekly or monthly.',
    );
    const text = await s.innerText();
    expect(text).not.toContain('professionally managed fund');
    expect(text).not.toMatch(/\d+(\.\d+)?\s?%/);
  });

  test('three points, each with an icon, beside a described photo', async ({ page }) => {
    await page.goto('/en/');
    const s = page.locator('#save');
    const points = s.locator('[data-points] > li');
    expect((await points.allInnerTexts()).map((t) => t.trim())).toEqual([
      'Set a goal and let it grow.',
      'Round up your payments.',
      'Withdraw when you need it.',
    ]);
    await expect(s.locator('[data-points] > li svg')).toHaveCount(3);
    const img = s.locator('figure picture img');
    expect((await img.getAttribute('alt'))!.length).toBeGreaterThan(10);
    await expect(s.locator('figure figcaption')).toHaveText('Your goal, a little at a time');
  });

  test('from 1024px the words sit left of the photo; on a phone, above it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const words = (await page.locator('#save [data-points]').boundingBox())!;
    const photo = (await page.locator('#save figure').boundingBox())!;
    expect(words.x + words.width).toBeLessThanOrEqual(photo.x);
    await page.setViewportSize({ width: 390, height: 844 });
    const words2 = (await page.locator('#save [data-points]').boundingBox())!;
    const photo2 = (await page.locator('#save figure').boundingBox())!;
    expect(words2.y + words2.height).toBeLessThanOrEqual(photo2.y);
  });
});

test.describe('Tickets (was Go out, R81)', () => {
  test("the plan's headline and its point", async ({ page }) => {
    await page.goto('/en/');
    const s = page.locator('#tickets');
    await expect(s.getByRole('heading', { level: 2 })).toHaveAccessibleName(
      'Kigali, booked. Concerts, matches and festivals, with tickets you can split.',
    );
    await expect(s).toContainText('Save for the big show before tickets drop.');
  });

  test('concerts, matches and festivals: three described photos in a snapping row', async ({
    page,
  }) => {
    await page.goto('/en/');
    const row = page.getByRole('region', { name: 'Concerts, matches and festivals', exact: true });
    await expect(row).toHaveAttribute('tabindex', '0');
    expect(await row.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain('x');
    const tiles = row.locator('figure');
    await expect(tiles).toHaveCount(3);
    expect((await row.locator('figcaption').allInnerTexts()).map((t) => t.trim())).toEqual([
      'Concerts',
      'Matches',
      'Festivals',
    ]);
    for (const alt of await row
      .locator('img')
      .evaluateAll((els) => els.map((el) => el.getAttribute('alt') ?? ''))) {
      expect(alt.length).toBeGreaterThan(10);
    }
  });

  test('on a phone the row scrolls with the arrow keys and never widens the page', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/');
    const row = page.getByRole('region', { name: 'Concerts, matches and festivals', exact: true });
    await row.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('from 1024px all three moments show without scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const row = page.getByRole('region', { name: 'Concerts, matches and festivals', exact: true });
    expect(await row.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  });

  test('split with four friends: four faces linked to one ticket, and the words say so', async ({
    page,
  }) => {
    await page.goto('/en/');
    const split = page.locator('#tickets [data-split]');
    await expect(split.locator('[data-face]')).toHaveCount(4);
    await expect(split.locator('[data-split-ticket] svg')).toHaveCount(1);
    await expect(split).toContainText('Split the ticket with your friends.');
  });

  test('reads in French and Kinyarwanda', async ({ page }) => {
    await page.goto('/fr/');
    await expect(page.locator('#tickets figcaption').nth(1)).toHaveText('Matchs');
    await page.goto('/rw/');
    await expect(page.locator('#save figure figcaption')).toHaveText('Intego yawe, buhoro buhoro');
  });
});
