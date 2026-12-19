import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * A preview build with no endpoint (LYNK_PREVIEW=1), served on :4174 by playwright.config.ts.
 * Disconnected mode exists only there: a production build without an endpoint fails (config.ts).
 */
const PREVIEW = 'http://localhost:4174';
const en = JSON.parse(readFileSync('messages/en.json', 'utf8'));

const hero = (page: Page) => page.locator('#waitlist-hero');
const phone = (page: Page) => hero(page).locator('input[data-field=phone]');
const consent = (page: Page) => hero(page).locator('input[name=consent]');
const submit = (page: Page) => hero(page).locator('button[type=submit]');

async function open(page: Page) {
  await page.addInitScript(() => {
    const calls: unknown[][] = [];
    (window as unknown as { __calls: unknown[][] }).__calls = calls;
    (window as unknown as { plausible: (...a: unknown[]) => void }).plausible = (...a) =>
      calls.push(a);
  });
  await page.goto(`${PREVIEW}/en/`);
  await expect(page.locator('#waitlist-hero[data-ready]')).toBeAttached();
  await page.waitForLoadState('networkidle');
}

test.describe('a preview build without an endpoint (R57)', () => {
  test('shows no notice, and keeps the form unable to post a number', async ({ page }) => {
    await open(page);
    await expect(page.getByText(/connected|sign-ups/i)).toHaveCount(0);
    await expect(hero(page)).toHaveAttribute('method', 'post');
    expect(await hero(page).getAttribute('action')).toBeNull();
    expect(await phone(page).getAttribute('name')).toBeNull();
  });

  test('a valid sign-up shows the normal confirmation, with no request and nothing stored', async ({
    page,
  }) => {
    await open(page);
    const requests: string[] = [];
    page.on('request', (r) => requests.push(`${r.method()} ${r.url()}`));

    // Invalid input still gets the normal inline error.
    await phone(page).fill('12');
    await consent(page).check();
    await submit(page).click();
    await expect(hero(page).getByText(en.waitlist.errors.invalid)).toBeVisible();
    await expect(phone(page)).toBeFocused();

    await phone(page).fill('788123456');
    await submit(page).click();
    const confirmation = page.locator('#waitlist-hero-done');
    await expect(confirmation).toHaveText(en.waitlist.success);
    await expect(confirmation).toBeFocused();
    await expect(hero(page)).toHaveCount(0);

    expect(requests).toEqual([]);
    expect(
      await page.evaluate(() => ({
        local: localStorage.length,
        session: sessionStorage.length,
        cookie: document.cookie,
      })),
    ).toEqual({ local: 0, session: 0, cookie: '' });
    // The same constant events as a live sign-up, and never a number.
    const calls = await page.evaluate(
      () => (window as unknown as { __calls: unknown[][] }).__calls,
    );
    expect(calls.map((c) => c[0]).filter((n) => String(n).startsWith('waitlist_'))).toEqual([
      'waitlist_start',
      'waitlist_submit',
      'waitlist_success',
    ]);
    expect(JSON.stringify(calls)).not.toMatch(/\d{7,}/);
  });
});
