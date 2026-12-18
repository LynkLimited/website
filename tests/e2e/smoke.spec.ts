import { expect, test } from '@playwright/test';

test('home page uses Satoshi on the bg token', async ({ page }) => {
  await page.goto('/en/');
  const body = page.locator('body');
  // next/font names the family after the `satoshi` const, so match case-insensitively.
  await expect(body).toHaveCSS('font-family', /satoshi/i);
  await expect(body).toHaveCSS('background-color', 'rgb(249, 251, 250)');
});
