import { expect, test, type Page } from '@playwright/test';

// R76: the bento pairs a photo crop with a large icon (spec §19.1); Pay shows the marks instead.
const CARDS = ['Save', 'Invest', 'Tickets', 'Circles', 'Pay'] as const;
const cards = (page: Page) => page.locator('#features [data-card]');

/** The distinct top edges of the cards, rounded: one entry per row. */
async function rows(page: Page) {
  const tops = await cards(page).evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top)),
  );
  const counts = new Map<number, number>();
  for (const t of tops) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.values()];
}

test('five feature cards, each titled, in plan order', async ({ page }) => {
  await page.goto('/en/');
  await expect(cards(page)).toHaveCount(5);
  const titles = await page.locator('#features [data-card] h3').allInnerTexts();
  expect(titles.map((t) => t.trim())).toEqual([...CARDS]);
  await expect(page.locator('#features h2')).toHaveText('One app for your money and your plans.');
});

for (const [width, expected] of [
  [360, [1, 1, 1, 1, 1]],
  [768, [1, 2, 2]],
  [1280, [2, 3]],
] as const) {
  test(`at ${width}px the cards sit in rows of ${expected.join(' + ')}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    expect(await rows(page)).toEqual([...expected]);
    // Never wider than the page.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

test('the corner chips lead to their sections, which exist; Pay has none', async ({ page }) => {
  await page.goto('/en/');
  const hrefs = await page
    .locator('#features [data-card] a')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(hrefs).toEqual(['#save', '#invest', '#tickets', '#circles']);
  for (const h of hrefs) await expect(page.locator(h!)).toHaveCount(1);
  await expect(page.locator('#features a[aria-label="More about Save"]')).toHaveCount(1);
});

test('each photo card pairs a decorative photo with a large icon', async ({ page }) => {
  await page.goto('/en/');
  for (const name of ['Save', 'Invest', 'Tickets', 'Circles']) {
    const card = cards(page).filter({ has: page.getByRole('heading', { name, exact: true }) });
    const img = card.locator('picture img');
    await expect(img).toHaveCount(1);
    // The card's words say what the photo shows; the photo itself is mood.
    await expect(img).toHaveAttribute('alt', '');
    const icon = card.locator('[data-card-icon] svg');
    await expect(icon).toHaveCount(1);
    // Below the fold it waits small (R83): measure it once the card is in view and has popped in.
    await card.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await icon.boundingBox())!.width).toBeGreaterThanOrEqual(28);
  }
});

test('Pay shows the MTN MoMo and Airtel Money marks beside words that name them', async ({
  page,
}) => {
  await page.goto('/en/');
  const pay = cards(page).filter({ has: page.getByRole('heading', { name: 'Pay', exact: true }) });
  await expect(pay).toContainText('MTN MoMo');
  await expect(pay).toContainText('Airtel Money');
  const marks = await pay
    .locator('img')
    .evaluateAll((els) => els.map((el) => el.getAttribute('src')));
  expect(marks).toEqual(['/brands/mtn-momo.png', '/brands/airtel-money.png']);
  // No speed promise (R76).
  await expect(pay).not.toContainText(/seconds/i);
});

test('cards round at most 16px and never pair a border with a wide shadow', async ({ page }) => {
  await page.goto('/en/');
  const styles = await cards(page).evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el);
      return { radius: parseFloat(s.borderTopLeftRadius), shadow: s.boxShadow };
    }),
  );
  expect(styles).toHaveLength(5);
  for (const s of styles) {
    expect(s.radius).toBeLessThanOrEqual(16);
    expect(s.shadow).toBe('none');
  }
});

test('from 1024px the wide Save card sets its photo beside its words', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/en/');
  const save = cards(page).first();
  const words = (await save.locator('[data-card-words]').boundingBox())!;
  const photo = (await save.locator('[data-card-photo]').boundingBox())!;
  expect(photo.x).toBeGreaterThanOrEqual(words.x + words.width);
  await page.setViewportSize({ width: 360, height: 800 });
  const words2 = (await save.locator('[data-card-words]').boundingBox())!;
  const photo2 = (await save.locator('[data-card-photo]').boundingBox())!;
  expect(photo2.y).toBeGreaterThanOrEqual(words2.y + words2.height);
});

test('nothing in a card takes focus but its chip', async ({ page }) => {
  await page.goto('/en/');
  const focusable = await page
    .locator('#features [data-card]')
    .locator('a, button, input, [tabindex]')
    .evaluateAll((els) => els.map((el) => el.tagName));
  expect(focusable).toEqual(['A', 'A', 'A', 'A']);
});

test('the cards read in French and Kinyarwanda', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator('#features [data-card] h3').first()).toHaveText('Épargner');
  await page.goto('/rw/');
  await expect(page.locator('#features [data-card] h3').last()).toHaveText('Kwishyura');
});
