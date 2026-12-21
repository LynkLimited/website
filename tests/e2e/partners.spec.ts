import { expect, test } from '@playwright/test';
import { claims } from '../../src/content/claims';
import { textContrasts } from './helpers/contrast';

/**
 * Partners (R99). Daniel: "Add a section that says partners and then list our partners as MO
 * Capital, RNIT, and the ticketing platforms". Who each is and what it does in Lynk, by name.
 */

const PARTNERS = [
  ['mtn', 'MTN MoMo', 'Mobile money'],
  ['airtel', 'Airtel Money', 'Mobile money'],
  ['bk', 'Bank of Kigali', 'Bank'],
  ['mocapital', 'MO Capital', 'Shares and bonds'],
  ['rnit', 'RNIT', 'Funds'],
  ['ticqet', 'Ticqet', 'Tickets'],
] as const;

const section = (page: import('@playwright/test').Page) => page.locator('#partners');

test('hidden while claims.partnerNames is off: Security runs straight into the questions (R106)', async ({
  page,
}) => {
  // Daniel, 21 Dec 2026: "hide the partners section". The list waits in the code for the flag.
  test.skip(claims.partnerNames, 'the Partners section is on');
  await page.goto('/en/');
  await expect(page.locator('#partners')).toHaveCount(0);
  await expect(page.locator('[data-partner]')).toHaveCount(0);
  const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids[ids.indexOf('security') + 1]).toBe('faq');
});

test.describe('while shown', () => {
  test.skip(!claims.partnerNames, 'hidden by claims.partnerNames (R106)');

  test('a Partners section after Security, before the questions', async ({ page }) => {
    await page.goto('/en/');
    const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
    const at = ids.indexOf('partners');
    expect(ids[at - 1]).toBe('security');
    expect(ids[at + 1]).toBe('faq');
    await expect(section(page).locator('h2')).toContainText('Our partners.');
  });

  test('the "Lynk sits in the middle" diagram is gone: Lynk in the middle is the hero now (R101)', async ({
    page,
  }) => {
    // Daniel, after R100: "with this now we can remove the section where we have links sits in the
    // middle". The partners stay, by name and logo, in this list.
    await page.goto('/en/');
    await expect(page.locator('[data-hub], svg[data-hub-lines]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: /Lynk sits in the middle/ })).toHaveCount(0);
    await expect(page.locator('main section#partners')).toHaveCount(1);
    await expect(page.locator('#our-partners')).toHaveCount(0);
  });

  test('names each partner, what it does in Lynk and who it is, with its logo', async ({
    page,
  }) => {
    await page.goto('/en/');
    await section(page).scrollIntoViewIfNeeded();
    const items = section(page).locator('li[data-partner]');
    await expect(items).toHaveCount(PARTNERS.length);
    for (const [i, [key, name, role]] of PARTNERS.entries()) {
      const li = items.nth(i);
      await expect(li).toHaveAttribute('data-partner', key);
      await expect(li.locator('h3')).toHaveText(name);
      await expect(li.locator('[data-partner-role]')).toHaveText(role);
      expect((await li.locator('[data-partner-about]').innerText()).length).toBeGreaterThan(20);
      // The name is written, so the logo beside it is decoration.
      const logo = li.locator('img:visible');
      await expect(logo).toHaveAttribute('alt', '');
      await logo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true);
    }
  });

  test('who each partner is, in each language', async ({ page }) => {
    await page.goto('/fr/');
    await expect(section(page).locator('h2')).toContainText('Nos partenaires.');
    await expect(section(page).locator('li[data-partner="rnit"] [data-partner-role]')).toHaveText(
      'Fonds',
    );
    await page.goto('/rw/');
    await expect(section(page).locator('h2')).toContainText('Abafatanyabikorwa bacu.');
  });

  test('readable and inside the screen', async ({ page }) => {
    await page.goto('/en/');
    const low = (await textContrasts(section(page))).filter((c) => c.ratio < 4.5);
    expect(low).toEqual([]);
    const overflow = await section(page).evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    expect(overflow).toBe(false);
  });
});
