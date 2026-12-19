import { expect, test } from '@playwright/test';

// R76: How it works on one route line; Security gated by the claims (Task 12).

test.describe('How it works', () => {
  test('three numbered steps, in order, joined by the route line', async ({ page }) => {
    await page.goto('/en/');
    const s = page.locator('#how-it-works');
    await expect(s.getByRole('heading', { level: 2 })).toHaveText('How it works');
    const steps = s.locator('ol > li');
    const texts = await steps.locator('p').allInnerTexts();
    // The brand names never break across lines.
    expect(texts[1]).toContain('MTN\u00a0MoMo');
    expect(texts[1]).toContain('Airtel\u00a0Money');
    expect(texts.map((t) => t.replace(/\u00a0/g, ' ').trim())).toEqual([
      'Sign up with your phone number and ID.',
      'Add money from MTN MoMo or Airtel Money.',
      'Save, invest and go out.',
    ]);
    await expect(s.locator('ol [data-step-line]:visible')).toHaveCount(2);
  });

  test('each step shows something real: the +250 chip, the two marks, the three things', async ({
    page,
  }) => {
    await page.goto('/en/');
    const s = page.locator('#how-it-works ol > li');
    await expect(s.nth(0).locator('[data-flag="rw"]')).toHaveCount(1);
    await expect(s.nth(0)).toContainText('+250');
    const marks = await s
      .nth(1)
      .locator('img')
      .evaluateAll((els) => els.map((el) => el.getAttribute('src')));
    expect(marks).toEqual(['/brands/mtn-momo.png', '/brands/airtel-money.png']);
    await expect(s.nth(2).locator('[data-step-visual] svg')).toHaveCount(3);
  });

  test('from 1024px the steps stand in one row; on a phone, one under another', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const tops = await page
      .locator('#how-it-works ol > li')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    await page.setViewportSize({ width: 390, height: 844 });
    const tops2 = await page
      .locator('#how-it-works ol > li')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(tops2).size).toBe(3);
  });
});

test.describe('Security', () => {
  test('exactly the two cards that are true today', async ({ page }) => {
    await page.goto('/en/');
    const cards = page.locator('#security article');
    await expect(cards).toHaveCount(2);
    expect((await cards.locator('h3').allInnerTexts()).map((t) => t.trim())).toEqual([
      'Your money, your name',
      'Locked to you',
    ]);
    // Worded as design, not as a promise already kept.
    await expect(cards.first()).toContainText('Lynk is designed so');
  });

  test('no unsigned claim anywhere on the page, and social proof stays hidden', async ({
    page,
  }) => {
    await page.goto('/en/');
    expect(await page.locator('body').innerText()).not.toMatch(
      /licensed by BNR|Data stays in Rwanda/,
    );
    await expect(page.locator('#social-proof')).toHaveCount(0);
  });

  test('reads in French and Kinyarwanda', async ({ page }) => {
    await page.goto('/fr/');
    await expect(page.locator('#security article h3').first()).toHaveText(
      'Votre argent, à votre nom',
    );
    await page.goto('/rw/');
    await expect(page.locator('#how-it-works ol > li p').last()).toHaveText(
      'Zigama, shora imari kandi usohoke.',
    );
  });
});
