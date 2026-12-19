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
  const toggle = scope.getByRole('button', { name: /Language|Ururimi|Langue/ });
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
    await expect(
      header(page).getByRole('button', { name: /Language|Ururimi|Langue/ }),
    ).toBeVisible();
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
    await expect(header(page).getByRole('link', { name: 'Join', exact: true })).toBeVisible();
    await expect(menuToggle(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('the sheet is laid out on the full rail, aligned with the header', async ({ page }) => {
    const toggleBox = (await menuToggle(page).boundingBox())!;
    await menuToggle(page).click();
    const dialog = page.getByRole('dialog');
    const close = (await dialog.getByRole('button', { name: 'Close menu' }).boundingBox())!;
    expect(Math.abs(close.x - toggleBox.x)).toBeLessThanOrEqual(2);
    const rails = await dialog
      .locator('.rail')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    for (const w of rails) expect(w).toBe(390);
    const join = (await dialog.getByRole('link', { name: 'Join the waitlist' }).boundingBox())!;
    // The rail has 20px side padding at this width.
    expect(Math.abs(join.width - (390 - 2 * 20))).toBeLessThanOrEqual(2);
  });

  for (const locale of ['en', 'fr', 'rw']) {
    for (const width of [360, 390]) {
      test(`header fits and sheet targets are 44px (${locale}, ${width}px)`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}/`);
        await page.waitForLoadState('networkidle');
        // Measure before opening the sheet, which makes the header inert.
        const controls = [
          header(page).locator('a[href$="#waitlist-hero"]'),
          header(page).locator('button.lg\\:hidden'),
        ];
        for (const c of controls) {
          const box = (await c.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        const text = header(page).locator('a[href$="#waitlist-hero"] > span.lg\\:hidden');
        expect((await text.boundingBox())!.height).toBeLessThan(30);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );

        await header(page).locator('button.lg\\:hidden').click();
        const dialog = page.getByRole('dialog');
        const targets = [
          dialog.locator('button[aria-label]').first(),
          dialog.locator('button[aria-controls]'),
          ...(await dialog.getByRole('link').all()),
        ];
        for (const t of targets) {
          const box = (await t.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
      });
    }
  }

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
    const position = () =>
      dialog.evaluate((d) => {
        const list = Array.from(d.querySelectorAll<HTMLElement>('a[href], button')).filter(
          (el) => !el.closest('[hidden]'),
        );
        return d.contains(document.activeElement)
          ? list.indexOf(document.activeElement as HTMLElement)
          : -1;
      });
    let wraps = 0;
    let previous = await position();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const now = await position();
      expect(now, 'focus stays inside the dialog').toBeGreaterThanOrEqual(0);
      if (now < previous) wraps++;
      previous = now;
    }
    expect(wraps).toBeGreaterThanOrEqual(1);
    // Shift+Tab from the first control lands on the last.
    await dialog.getByRole('link', { name: 'Lynk home' }).focus();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('link', { name: 'Join the waitlist' })).toBeFocused();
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

test('choosing the section already in the URL still scrolls to it', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  const choose = async () => {
    await menuToggle(page).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Security' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };
  const top = () =>
    page.evaluate(() => document.getElementById('security')!.getBoundingClientRect().top);
  await choose();
  await expect.poll(top).toBeLessThan(120);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(top).toBeGreaterThan(500);
  await choose();
  await expect.poll(top).toBeLessThan(120);
});

test('the sheet icon morphs from lines to the X after opening', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  await menuToggle(page).click();
  const icon = page.getByRole('dialog').locator('.menu-icon');
  await expect(icon).toHaveAttribute('data-open', 'true');
});

test('a focused skip link sits above the nav', async ({ page }) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo(0, 50));
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  const box = (await skip.boundingBox())!;
  const onTop = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href') === '#main',
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(onTop).toBe(true);
});

test.describe('legal pages', () => {
  test('nav links go home, the language switch keeps the page, the bar never hides', async ({
    page,
  }) => {
    await page.goto('/en/privacy/');
    await page.waitForLoadState('networkidle');
    if (await isMobile(page)) {
      await menuToggle(page).click();
      await expect(page.getByRole('dialog').getByRole('link', { name: 'Save' })).toHaveAttribute(
        'href',
        '/en/#save',
      );
      await page.keyboard.press('Escape');
    } else {
      await expect(header(page).getByRole('link', { name: 'Save' })).toHaveAttribute(
        'href',
        '/en/#save',
      );
    }
    await expect(header(page).getByRole('link', { name: 'Lynk home' })).toHaveAttribute(
      'href',
      '/en/',
    );
    const { scope } = await openLanguageSwitch(page);
    await expect(scope.getByRole('link', { name: 'Français' })).toHaveAttribute(
      'href',
      '/fr/privacy/',
    );
    await page.keyboard.press('Escape');
    if (await isMobile(page)) await page.keyboard.press('Escape');
    // Focus inside the header forces it visible, which would hide a regression: blur first.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(
      await page.evaluate(() => document.querySelector('#site-nav')!.matches(':focus-within')),
    ).toBe(false);
    await page.evaluate(() => {
      document.body.style.minHeight = '5000px'; // the legal page is short; make it scrollable
    });
    await page.evaluate(() => window.scrollTo(0, 1000));
    await page.evaluate(() => window.scrollBy(0, 1000));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('the terms page keeps its path across languages', async ({ page }) => {
    await page.goto('/rw/terms/');
    await page.waitForLoadState('networkidle');
    const { scope } = await openLanguageSwitch(page);
    await expect(scope.getByRole('link', { name: 'English' })).toHaveAttribute(
      'href',
      '/en/terms/',
    );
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
    const toggle = scope.getByRole('button', { name: /Language|Ururimi|Langue/ });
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
