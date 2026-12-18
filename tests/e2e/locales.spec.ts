import { expect, test } from '@playwright/test';

for (const l of ['en', 'rw', 'fr']) {
  test(`/${l}/ sets html lang`, async ({ page }) => {
    await page.goto(`/${l}/`);
    await expect(page.locator(`html[lang="${l}"]`)).toHaveCount(1);
  });
}

test('/ ends at /en/', async ({ page }) => {
  await page.goto('/');
  await page.waitForURL('**/en/');
  await expect(page.locator('html[lang="en"]')).toHaveCount(1);
});

test('/en/privacy/ shows the draft notice', async ({ page }) => {
  await page.goto('/en/privacy/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(
    page.getByText('This notice is a draft and will be finalised before launch.'),
  ).toBeVisible();
});

test('/fr/terms/ shows the stub in French', async ({ page }) => {
  await page.goto('/fr/terms/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Bientôt disponible avant le lancement')).toBeVisible();
});

test('unknown locale serves a real 404 document with a way back', async ({ page }) => {
  const response = await page.goto('/de/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html[lang]')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/');
});
