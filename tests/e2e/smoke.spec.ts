import { expect, test } from '@playwright/test';

test('home page uses Archivo on the bg token (B3)', async ({ page }) => {
  await page.goto('/en/');
  const body = page.locator('body');
  // fonts.ts names the family `archivo`, after its constant (next/font's declarations).
  await expect(body).toHaveCSS('font-family', /^archivo/i);
  await expect(body).toHaveCSS('background-color', 'rgb(249, 251, 250)');
});
