import { expect, test, type Locator, type Page } from '@playwright/test';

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

/**
 * Brings the language links into view. On desktop they sit behind a disclosure in the bar; on
 * mobile they are a row of links in the menu sheet, shown as soon as it opens.
 */
async function openLanguageSwitch(page: Page) {
  if (await isMobile(page)) {
    await menuToggle(page).click();
    return { scope: page.getByRole('dialog') };
  }
  const toggle = header(page).getByRole('button', { name: /Language|Ururimi|Langue/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  return { scope: header(page) };
}

/** The largest box around the element's centre that still lands on it (pseudo-elements count). */
function hitArea(target: Locator) {
  return target.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.x + r.width / 2;
    const cy = r.y + r.height / 2;
    const reaches = (x: number, y: number) => {
      const t = document.elementFromPoint(x, y);
      return !!t && (t === el || el.contains(t));
    };
    let left = 0;
    let right = 0;
    let up = 0;
    let down = 0;
    while (reaches(cx - left - 1, cy)) left++;
    while (reaches(cx + right + 1, cy)) right++;
    while (reaches(cx, cy - up - 1)) up++;
    while (reaches(cx, cy + down + 1)) down++;
    return { w: left + right + 1, h: up + down + 1 };
  });
}

/** The left edge of an element's text, not of its box. */
const textLeft = (target: Locator) =>
  target.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().left;
  });

test.describe('desktop nav', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto('/en/');
    await page.waitForLoadState('networkidle'); // scroll listeners attach on hydration
  });

  test('links, join button and language toggle', async ({ page }) => {
    const links = header(page).getByRole('navigation').getByRole('link');
    await expect(links).toHaveText(['Save', 'Invest', 'Tickets', 'Circles', 'Security']);
    await expect(header(page).getByRole('link', { name: 'Join the waitlist' })).toBeVisible();
    await expect(
      header(page).getByRole('button', { name: /Language|Ururimi|Langue/ }),
    ).toBeVisible();
    await expect(header(page)).toHaveCSS('height', '64px');
    // 44px targets at every width: tablets in landscape are touch screens too.
    for (const target of [
      ...(await links.all()),
      header(page).getByRole('button', { name: /Language|Ururimi|Langue/ }),
    ]) {
      expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });

  for (const locale of ['en', 'rw', 'fr']) {
    test(`the links are centred on the page, not between their neighbours (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/`);
      const box = (await header(page).getByRole('navigation').boundingBox())!;
      const centre = await page.evaluate(() => document.documentElement.clientWidth / 2);
      expect(Math.abs(box.x + box.width / 2 - centre)).toBeLessThanOrEqual(2);
    });
  }

  test('frosts after 8px of scroll', async ({ page }) => {
    await expect(header(page)).toHaveAttribute('data-scrolled', 'false');
    await page.evaluate(() => window.scrollTo({ top: 20, behavior: 'instant' }));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveCSS('backdrop-filter', 'blur(16px) saturate(1.4)');
    // Still over the dark hero, so the frost is its green at 86% (the light frost past it is
    // tested under B3), and no line under it (R62: the page draws no horizontal lines).
    await expect(header(page)).toHaveCSS('background-color', 'rgba(14, 63, 43, 0.86)');
    await expect(header(page)).toHaveCSS('border-bottom-width', '0px');
  });

  test('stays while the page scrolls, leaves once the footer reaches it, and comes back', async ({
    page,
  }) => {
    // Daniel (R65): the bar stays so its logo can draw; it gives way to the footer's own.
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
    await page.evaluate(() =>
      window.scrollTo({
        top: document.getElementById('site-footer')!.offsetTop,
        behavior: 'instant',
      }),
    );
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    await page.evaluate(() =>
      window.scrollTo({
        top: document.getElementById('site-footer')!.offsetTop - 600,
        behavior: 'instant',
      }),
    );
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('does not hide while still inside the hero', async ({ page }) => {
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('keyboard focus brings a hidden nav back', async ({ page }) => {
    await page.evaluate(() =>
      window.scrollTo({
        top: document.getElementById('site-footer')!.offsetTop,
        behavior: 'instant',
      }),
    );
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(header(page).locator(':focus')).toHaveCount(1);
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  });

  test('marks the current section with aria-current', async ({ page }) => {
    await page.locator('#invest').scrollIntoViewIfNeeded();
    await page.evaluate(() =>
      document.getElementById('invest')!.scrollIntoView({ behavior: 'instant' }),
    );
    await expect(header(page).getByRole('link', { name: 'Invest' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(header(page).getByRole('link', { name: 'Save' })).not.toHaveAttribute(
      'aria-current',
      'true',
    );
    // Resting links are muted, so the current one in ink stands out.
    await expect(header(page).getByRole('link', { name: 'Save' })).toHaveCSS(
      'color',
      'rgb(94, 110, 105)',
    );
    await expect(header(page).getByRole('link', { name: 'Invest' })).toHaveCSS(
      'color',
      'rgb(13, 22, 19)',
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
        // Measure before opening the sheet, which makes the header inert. The small Join button
        // is 36px to see; its hit area reaches 44px.
        const joinHit = await hitArea(header(page).locator('a[href$="#waitlist-hero"]'));
        expect(joinHit.w).toBeGreaterThanOrEqual(44);
        expect(joinHit.h).toBeGreaterThanOrEqual(44);
        const toggleBox = (await header(page).locator('button.lg\\:hidden').boundingBox())!;
        expect(toggleBox.width).toBeGreaterThanOrEqual(44);
        expect(toggleBox.height).toBeGreaterThanOrEqual(44);
        const text = header(page).locator('a[href$="#waitlist-hero"] > span.lg\\:hidden');
        expect((await text.boundingBox())!.height).toBeLessThan(30);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );

        await header(page).locator('button.lg\\:hidden').click();
        const dialog = page.getByRole('dialog');
        // Every link, the language row included.
        const targets = [
          dialog.locator('button[aria-label]').first(),
          ...(await dialog.getByRole('link').all()),
        ];
        expect(targets.length).toBe(1 + 1 + 5 + 3 + 1);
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

  test('the sheet shows every language as a row of links, aligned with the menu links', async ({
    page,
  }) => {
    await menuToggle(page).click();
    const dialog = page.getByRole('dialog');
    // No disclosure: the three choices are in view as soon as the sheet opens.
    await expect(dialog.getByRole('button', { name: /Language/ })).toHaveCount(0);
    await expect(dialog.getByText('Language', { exact: true })).toBeVisible();
    const row = dialog.getByRole('list', { name: 'Language' });
    const links = row.getByRole('link');
    await expect(links).toHaveText(['English', 'Ikinyarwanda', 'Français']);
    await expect(links.nth(0)).toHaveAttribute('aria-current', 'true');
    await expect(links.nth(1)).not.toHaveAttribute('aria-current', /.*/);
    await expect(links.nth(1)).toHaveAttribute('href', '/rw/');
    await expect(links.nth(2)).toHaveAttribute('href', '/fr/');
    await expect(links.nth(2)).toHaveAttribute('lang', 'fr');
    const boxes = await links.evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        return { top: r.top, width: r.width, height: r.height };
      }),
    );
    for (const b of boxes) {
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.top).toBe(boxes[0].top); // one row
    }
    // The row starts on the same left edge as the menu links.
    const save = dialog.getByRole('link', { name: 'Save' });
    expect(Math.abs((await textLeft(links.first())) - (await textLeft(save)))).toBeLessThanOrEqual(
      1,
    );
    // Escape from a language link closes the sheet and returns focus to the menu button.
    await links.nth(2).focus();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(menuToggle(page)).toBeFocused();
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
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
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

test('the nav Join is the small button: 36px to see, at least 44x44 to hit, 14px label', async ({
  page,
}) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  const join = header(page).locator('a[href$="#waitlist-hero"]');
  expect((await join.boundingBox())!.height).toBe(36);
  await expect(join).toHaveCSS('font-size', '14px');
  const hit = await hitArea(join);
  console.log(`nav join hit area: ${hit.w}x${hit.h}`);
  expect(hit.w).toBeGreaterThanOrEqual(44);
  expect(hit.h).toBeGreaterThanOrEqual(44);
});

test('the focused skip link is a dark pill with the brand ring, inside the nav', async ({
  page,
}) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  const look = await skip.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      ring: s.outlineColor,
      style: s.outlineStyle,
      width: s.outlineWidth,
      fill: s.backgroundColor,
      text: s.color,
    };
  });
  // green-700 ring (no browser blue), white on green-950.
  expect(look).toEqual({
    ring: 'rgb(12, 125, 80)',
    style: 'solid',
    width: '2px',
    fill: 'rgb(9, 37, 26)',
    text: 'rgb(255, 255, 255)',
  });
  const box = (await skip.boundingBox())!;
  const navHeight = (await header(page).boundingBox())!.height;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(navHeight);
});

test('a focused skip link sits above the nav', async ({ page }) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo({ top: 50, behavior: 'instant' }));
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
    // Closes the desktop list, or the mobile sheet.
    await page.keyboard.press('Escape');
    // Focus inside the header forces it visible, which would hide a regression: blur first.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(
      await page.evaluate(() => document.querySelector('#site-nav')!.matches(':focus-within')),
    ).toBe(false);
    // Same rule as the home page: the bar stays until the footer reaches it.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
    await page.evaluate(() =>
      window.scrollTo({
        top: document.getElementById('site-footer')!.offsetTop,
        behavior: 'instant',
      }),
    );
    await expect(header(page)).toHaveAttribute('data-hidden', 'true');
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

  test('Enter opens and Escape closes, returning focus to the toggle', async ({ page }, info) => {
    // The sheet shows the languages as links, with nothing to open (see the mobile nav tests).
    test.skip(info.project.name !== 'desktop');
    await page.goto('/en/');
    const toggle = header(page).getByRole('button', { name: /Language|Ururimi|Langue/ });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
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
      page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: 'instant' }), id);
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

/** The nav logo's parts, as painted: how much of the line is drawn and the dots' scale. */
const logoState = (page: Page) =>
  page.evaluate(() => {
    const part = (name: string) => document.querySelector(`#site-nav [data-logo-part="${name}"]`)!;
    const scale = (el: Element) => {
      const v = getComputedStyle(el).scale;
      return v === 'none' ? 1 : parseFloat(v);
    };
    const stroke = getComputedStyle(part('stroke'));
    // With the effect on, the line is a dash of length 1 (pathLength) shifted by the offset.
    // Computed as "calc(1.002px)" while a var() feeds it: read the number, clamp to 0..1.
    const offset = Number(stroke.strokeDashoffset.match(/-?[\d.]+/)![0]);
    const drawn =
      stroke.strokeDasharray === 'none'
        ? 1
        : Math.round(Math.min(1, Math.max(0, 1 - offset)) * 100) / 100;
    return { drawn, head: scale(part('head')), node: scale(part('node')) };
  });

const scrollToFraction = (page: Page, f: number) =>
  page.evaluate((f) => {
    const end = document.getElementById('site-footer')!.offsetTop - innerHeight;
    window.scrollTo({ top: Math.round(end * f), behavior: 'instant' });
  }, f);

test.describe('the nav logo (R68)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
  });

  test('the nav logo stays whole and still while the page scrolls', async ({ page }) => {
    for (const f of [0, 0.5, 1]) {
      await scrollToFraction(page, f);
      await page.waitForTimeout(300);
      expect(await logoState(page), `at ${f}`).toEqual({ drawn: 1, head: 1, node: 1 });
    }
    const names = await page
      .locator('#site-nav [data-logo-part]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names).toEqual(['none', 'none', 'none']);
  });

  test('has no reading line beside it: Daniel took the scroll line out (R69)', async ({ page }) => {
    await expect(page.locator('[data-scroll-progress]')).toHaveCount(0);
  });
});

for (const [name, options] of [
  ['under reduced motion', { reducedMotion: 'reduce' as const }],
  ['without JavaScript', { javaScriptEnabled: false }],
] as const) {
  test(`the nav logo is whole from the start ${name}`, async ({ browser }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const s = await logoState(page);
    expect(s).toEqual({ drawn: 1, head: 1, node: 1 });
    await context.close();
  });
}

/** A token's colour as the browser computes it, for comparing against painted styles. */
const tokenColor = (page: Page, token: string, alpha = 1) =>
  page.evaluate(
    ([token, alpha]) => {
      const probe = document.createElement('i');
      probe.style.color = `hsl(var(${token}) / ${alpha})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    },
    [token, alpha] as const,
  );

/** The logo's word, which carries the bar's ink. */
const word = (page: Page) => header(page).getByText('lynk', { exact: true });

test.describe('over the dark hero the nav is light on green (B3)', () => {
  test('light on the green at the top, frosted green inside the hero, the light bar past it', async ({
    page,
  }) => {
    await page.goto('/en/');
    await expect(header(page)).toHaveAttribute('data-tone', 'dark');
    await expect(word(page)).toHaveCSS('color', 'rgb(255, 255, 255)');
    await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
    await expect(header(page)).toHaveAttribute('data-scrolled', 'true');
    await expect(header(page)).toHaveAttribute('data-tone', 'dark');
    await expect(header(page)).toHaveCSS(
      'background-color',
      await tokenColor(page, '--green-900', 0.86),
    );
    await page.evaluate(() =>
      window.scrollTo({
        top: document.getElementById('top')!.offsetHeight + 40,
        behavior: 'instant',
      }),
    );
    await expect(header(page)).toHaveAttribute('data-tone', 'light');
    await expect(word(page)).toHaveCSS('color', await tokenColor(page, '--ink'));
    await expect(header(page)).toHaveCSS('background-color', await tokenColor(page, '--bg', 0.86));
  });

  test('its focus ring is green-300 on the green, the usual ring past it', async ({ page }) => {
    await page.goto('/en/');
    const join = header(page).getByRole('link', { name: /Join/ });
    await join.focus();
    await expect(join).toHaveCSS('outline-color', await tokenColor(page, '--green-300'));
  });

  test('links read at 4.5:1 or more on the green (desktop)', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'the links show from 1024px');
    await page.goto('/en/');
    const ratios = await header(page)
      .locator('nav a')
      .evaluateAll((links) => {
        const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const paint = (color: string) => {
          c.fillStyle = color;
          c.fillRect(0, 0, 1, 1);
          return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
        };
        const lum = ([r, g, b]: number[]) => {
          const f = (v: number) => {
            const x = v / 255;
            return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const bg = lum(paint(getComputedStyle(document.getElementById('top')!).backgroundColor));
        return links.map((a) => {
          const fg = lum(paint(getComputedStyle(a).color));
          return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        });
      });
    expect(ratios.length).toBeGreaterThan(0);
    for (const r of ratios) expect(r).toBeGreaterThanOrEqual(4.5);
  });

  test('opening the menu from the top turns the bar light over the sheet (phone)', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile', 'the menu button shows below 1024px');
    await page.goto('/en/');
    await expect(header(page)).toHaveAttribute('data-tone', 'dark');
    await header(page).getByRole('button', { name: 'Menu' }).click();
    await expect(header(page)).toHaveAttribute('data-tone', 'light');
    await expect(word(page)).toHaveCSS('color', await tokenColor(page, '--ink'));
  });

  test('legal pages have no dark hero, so the bar is light there', async ({ page }) => {
    await page.goto('/en/privacy/');
    await expect(header(page)).toHaveAttribute('data-tone', 'light');
  });
});

test('without JavaScript the bar over the hero is solid green, so it reads wherever it sits', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/');
  await expect(header(page)).toHaveAttribute('data-tone', 'dark');
  await expect(header(page)).toHaveCSS('background-color', await tokenColor(page, '--green-900'));
  await context.close();
});
