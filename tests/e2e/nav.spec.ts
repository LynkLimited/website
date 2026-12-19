import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    __plausible: unknown[][];
  }
}

const header = (page: Page) => page.locator('#site-nav');
const menuToggle = (page: Page) => header(page).getByRole('button', { name: 'Menu', exact: true });

async function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 0) < 1024;
}

// On mobile the language switch lives in the menu sheet.
async function openLanguageSwitch(page: Page) {
  if (await isMobile(page)) await menuToggle(page).click();
  const scope = (await isMobile(page)) ? page.getByRole('dialog') : header(page);
  const toggle = scope.getByRole('button', { name: /Language/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  return { scope, toggle };
}

test.describe('desktop nav', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto('/en/');
    await page.waitForLoadState('networkidle'); // scroll listeners attach on hydration
  });

  test('links, join button and language toggle', async ({ page }) => {
    const links = header(page).getByRole('navigation').getByRole('link');
    await expect(links).toHaveText(['Save', 'Invest', 'Go out', 'Circles', 'Security']);
    await expect(header(page).getByRole('link', { name: 'Join the waitlist' })).toBeVisible();
    await expect(header(page).getByRole('button', { name: /Language/ })).toBeVisible();
    await expect(header(page)).toHaveCSS('height', '64px');
  });

  test('frosts after 8px of scroll', async ({ page }) => {
    await expect(header(page)).toHaveAttribute('data-scrolled', 'false');
    await page.evaluate(() => window.scrollTo(0, 20));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveCSS('backdrop-filter', /blur\(18px\)/);
  });

  test('hides on scroll down past the hero and returns on scroll up', async ({ page }) => {
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
    await page.evaluate(() => window.scrollTo(0, 2000));
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    await page.evaluate(() => window.scrollTo(0, 1800));
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('does not hide while still inside the hero', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('keyboard focus brings a hidden nav back', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, 2000));
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(header(page).locator(':focus')).toHaveCount(1);
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('marks the current section with aria-current', async ({ page }) => {
    await page.locator('#invest').scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById('invest')!.scrollIntoView());
    await expect(header(page).getByRole('link', { name: 'Invest' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(header(page).getByRole('link', { name: 'Save' })).not.toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});

test.describe('mobile nav', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile');
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
  });

  test('shows logo, join and menu button; links are hidden', async ({ page }) => {
    await expect(header(page).getByRole('navigation').getByRole('link').first()).toBeHidden();
    await expect(header(page).getByRole('link', { name: 'Join the waitlist' })).toBeVisible();
    await expect(menuToggle(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('touch targets are at least 44x44', async ({ page }) => {
    const targets = [
      menuToggle(page),
      header(page).getByRole('link', { name: 'Join the waitlist' }),
    ];
    await menuToggle(page).click();
    const dialog = page.getByRole('dialog');
    targets.push(
      dialog.getByRole('button', { name: 'Close menu' }),
      dialog.getByRole('button', { name: /Language/ }),
      ...(await dialog.getByRole('link').all()),
    );
    for (const t of targets) {
      const box = (await t.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('menu opens as a modal dialog, traps focus and closes with Escape', async ({ page }) => {
    const toggle = menuToggle(page);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-menu-open', '');
    await expect(dialog.locator(':focus')).toHaveCount(1);
    await expect(page.locator('#main')).toHaveJSProperty('inert', true);
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab');
      expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('html')).not.toHaveAttribute('data-menu-open', '');
    await expect(page.locator('#main')).toHaveJSProperty('inert', false);
  });

  test('choosing a link closes the menu and scrolls to the section', async ({ page }) => {
    await menuToggle(page).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Security' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() => document.getElementById('security')!.getBoundingClientRect().top),
      )
      .toBeLessThan(120);
    await expect(page).toHaveURL(/#security$/);
  });
});

test.describe('language switch', () => {
  test('keeps the section when switching language', async ({ page }) => {
    await page.goto('/en/#save');
    const { scope } = await openLanguageSwitch(page);
    await expect(scope.getByRole('link', { name: 'English' })).toBeVisible();
    await expect(scope.getByRole('link', { name: 'Ikinyarwanda' })).toBeVisible();
    await scope.getByRole('link', { name: 'Français' }).click();
    await expect(page).toHaveURL(/\/fr\/#save$/);
  });

  test('Enter opens and Escape closes, returning focus to the toggle', async ({ page }) => {
    await page.goto('/en/');
    if (await isMobile(page)) await menuToggle(page).click();
    const scope = (await isMobile(page)) ? page.getByRole('dialog') : header(page);
    const toggle = scope.getByRole('button', { name: /Language/ });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    // Escape on an open language list must not also close the mobile sheet.
    if (await isMobile(page)) await expect(page.getByRole('dialog')).toBeVisible();
  });

  for (const hash of [
    '#%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E',
    '#javascript:alert(1)',
    '#faq?x=1',
  ]) {
    test(`drops an unknown hash (${hash})`, async ({ page }) => {
      await page.goto(`/en/${hash}`);
      const { scope } = await openLanguageSwitch(page);
      await expect(scope.getByRole('link', { name: 'Français' })).toHaveAttribute('href', '/fr/');
    });
  }

  test('server-rendered links carry no hash', async ({ request }) => {
    const html = await (await request.get('/en/')).text();
    expect(html).toContain('href="/fr/"');
  });
});

test.describe('analytics and motion', () => {
  test('scroll_depth fires once per section, only on intersection', async ({ page }) => {
    await page.addInitScript(() => {
      window.__plausible = [];
      (window as unknown as { plausible: (...a: unknown[]) => void }).plausible = (...a) => {
        window.__plausible.push(a);
      };
    });
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => window.__plausible)).toEqual([]);
    const scrollTo = (id: string) =>
      page.evaluate((i) => document.getElementById(i)!.scrollIntoView(), id);
    await scrollTo('invest');
    await expect
      .poll(() => page.evaluate(() => window.__plausible.length))
      .toBeGreaterThanOrEqual(1);
    await scrollTo('top');
    await scrollTo('invest');
    await scrollTo('save');
    await expect
      .poll(() =>
        page.evaluate(() => window.__plausible.filter((c) => JSON.stringify(c).includes('save'))),
      )
      .toHaveLength(1);
    const calls = await page.evaluate(() => window.__plausible);
    expect(calls.filter((c) => JSON.stringify(c).includes('invest'))).toEqual([
      ['scroll_depth', { props: { section: 'invest' } }],
    ]);
  });

  test('reduced motion makes the nav transitions instant', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await expect(header(page)).toHaveCSS('transition-duration', '0s');
    await context.close();
  });
});
