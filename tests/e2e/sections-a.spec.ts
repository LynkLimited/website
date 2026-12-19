import { expect, test } from '@playwright/test';

// R76: Circles and Invest in the hero's grammar. Circles: a real photo and three steps joined by
// the route line. Invest: the RSE companies as a board (logos, names, tickers; no prices).

test.describe('Circles', () => {
  test('the two-tone heading, three steps in order and the trust line, verbatim', async ({
    page,
  }) => {
    await page.goto('/en/');
    const s = page.locator('#circles');
    await expect(s.getByRole('heading', { level: 2 })).toHaveAccessibleName(
      'Your ikimina, without the notebook. Save, invest or plan a trip with friends, family or colleagues.',
    );
    const steps = s.locator('ol > li');
    await expect(steps).toHaveCount(3);
    expect((await steps.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())).toEqual([
      '1 Start a circle and invite people.',
      '2 Agree how much and how often.',
      '3 Watch it grow together.',
    ]);
    await expect(s.locator('[data-trust-line]')).toHaveText(
      "Everyone's money stays in their own name. No one holds the pot.",
    );
  });

  test('a described photo with its caption, and a route line between the steps', async ({
    page,
  }) => {
    await page.goto('/en/');
    const s = page.locator('#circles');
    const img = s.locator('figure picture img');
    await expect(img).toHaveCount(1);
    expect((await img.getAttribute('alt'))!.length).toBeGreaterThan(10);
    await expect(s.locator('figure figcaption')).toHaveText('Saving together');
    // A line from each step to the next: two links for three steps.
    await expect(s.locator('ol [data-step-line]')).toHaveCount(2);
  });

  test('from 1024px the photo sits beside the steps; below, above them', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const photo = (await page.locator('#circles figure').boundingBox())!;
    const steps = (await page.locator('#circles ol').boundingBox())!;
    expect(photo.x + photo.width).toBeLessThanOrEqual(steps.x);
    await page.setViewportSize({ width: 390, height: 844 });
    const photo2 = (await page.locator('#circles figure').boundingBox())!;
    const steps2 = (await page.locator('#circles ol').boundingBox())!;
    expect(photo2.y + photo2.height).toBeLessThanOrEqual(steps2.y);
  });
});

test.describe('Invest', () => {
  test("the plan's headline and the risk footnote, verbatim", async ({ page }) => {
    await page.goto('/en/');
    const s = page.locator('#invest');
    await expect(s.getByRole('heading', { level: 2 })).toHaveAccessibleName(
      'Own a piece of Rwanda. Shares in the companies you use every day, and government bonds.',
    );
    await expect(s.locator('[data-risk]')).toHaveText(
      'Investing involves risk. The value of investments can go down as well as up.',
    );
    await expect(s.locator('[data-points] > li')).toHaveCount(3);
  });

  test('the board lists the five RSE companies with their logos, and government bonds', async ({
    page,
  }) => {
    await page.goto('/en/');
    const rows = page.locator('#invest [data-board] li');
    const names = (await rows.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    expect(names).toEqual([
      'BK Group BOK',
      'MTN Rwanda MTNR',
      'Bralirwa BLR',
      'I&M Bank Rwanda IMR',
      'Cimerwa CMR',
      'Government bonds',
    ]);
    const logos = await page
      .locator('#invest [data-board] img')
      .evaluateAll((els) => els.map((el) => el.getAttribute('src')));
    expect(logos).toEqual([
      '/brands/rse-bk.png',
      '/brands/rse-mtn.png',
      '/brands/rse-bralirwa.png',
      '/brands/rse-im.png',
      '/brands/rse-cimerwa.png',
    ]);
  });

  test('the risk footnote closes the section: after the board on a phone, under the points beside it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/');
    const board = (await page.locator('#invest [data-board]').boundingBox())!;
    const risk = (await page.locator('#invest [data-risk]').boundingBox())!;
    expect(risk.y).toBeGreaterThanOrEqual(board.y + board.height);
    await page.setViewportSize({ width: 1280, height: 900 });
    const board2 = (await page.locator('#invest [data-board]').boundingBox())!;
    const risk2 = (await page.locator('#invest [data-risk]').boundingBox())!;
    expect(risk2.x + risk2.width).toBeLessThanOrEqual(board2.x);
  });

  test('no prices, returns or app mockups in the section', async ({ page }) => {
    await page.goto('/en/');
    const text = await page.locator('#invest').innerText();
    expect(text).not.toMatch(/\bRWF\b|\d+(\.\d+)?\s?%/);
    await expect(page.locator('#invest [data-mockup]')).toHaveCount(0);
  });

  test('reads in French and Kinyarwanda', async ({ page }) => {
    await page.goto('/fr/');
    await expect(page.locator('#invest h2')).toContainText('Possédez une part du Rwanda.');
    await page.goto('/rw/');
    await expect(page.locator('#circles [data-trust-line]')).toHaveText(
      'Amafaranga ya buri wese aguma mu izina rye. Nta muntu ubika ikigega.',
    );
  });
});
