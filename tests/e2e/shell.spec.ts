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
  'join',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/en/');
});

test('rail rules show from 1024px up only', async ({ page }, info) => {
  const display = await page.evaluate(
    () => getComputedStyle(document.querySelector('.rail')!, '::before').display,
  );
  if (info.project.name === 'desktop') expect(display).not.toBe('none');
  else expect(display).toBe('none');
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
  await expect(page.locator('h1')).toHaveCount(1);
});

test('the logo is visible', async ({ page }) => {
  await expect(page.getByRole('img', { name: 'Lynk' }).first()).toBeVisible();
});
