import { expect, test } from '@playwright/test';

const H1 = 'Save, invest and go out. Together, with the people you trust.';

test('the h1 is visible at domcontentloaded, never animated or split', async ({ page }) => {
  await page.goto('/en/', { waitUntil: 'domcontentloaded' });
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveAccessibleName(H1);
  expect(await h1.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  await expect(h1).not.toHaveAttribute('data-reveal', /.*/);
  expect(await page.getByRole('heading', { level: 1 }).count()).toBe(1);
  expect(await h1.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  // The supporting line is never animated either.
  const lead = page.locator('#top .hero-lead');
  await expect(lead).toBeVisible();
  expect(await lead.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});

test('hero intro animates only the pill, form and phone', async ({ page }) => {
  await page.goto('/en/');
  const kids = page.locator('#top .hero-intro > :not(h1):not(.hero-lead)');
  await expect(kids).toHaveCount(3);
  const names = await kids.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).animationName),
  );
  for (const n of names) expect(n).toBe('fade-up-16');
  const delays = await kids.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).animationDelay),
  );
  expect(delays).toEqual(['0s', '0.08s', '0.16s']);
});

test('without JavaScript the h1 and the form are visible', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#waitlist-hero')).toBeVisible();
  await context.close();
});

test('reduced motion shows the route line drawn and nothing animated', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/en/');
  const offset = await page
    .locator('.route-line')
    .first()
    .evaluate((el) => getComputedStyle(el).strokeDashoffset);
  expect(offset).toBe('0px');
  const names = await page
    .locator('#top .hero-intro > :not(h1):not(.hero-lead)')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
  expect(names).toEqual(['none', 'none', 'none']);
  await context.close();
});

test('the phone input sits above the fold at 390x844', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/en/');
  await page.waitForTimeout(700); // let the fade-up settle so the box is final
  const box = await page.locator('#waitlist-hero [data-field="phone"]').boundingBox();
  expect(box).not.toBeNull();
  console.log(`phone input bottom: ${box!.y + box!.height}`);
  expect(box!.y + box!.height).toBeLessThan(844);
  await context.close();
});

test('the Join button is green-500 with green-950 text and at least 48px tall', async ({
  page,
}) => {
  await page.goto('/en/');
  const btn = page.locator('#waitlist-hero button[type="submit"]');
  const s = await btn.evaluate((el) => {
    const c = getComputedStyle(el);
    return { bg: c.backgroundColor, color: c.color };
  });
  expect(s).toEqual({ bg: 'rgb(20, 184, 118)', color: 'rgb(9, 37, 26)' });
  expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test('payment line is plain text and no partner logos exist', async ({ page }) => {
  await page.goto('/en/');
  const hero = page.locator('#top');
  await expect(hero.getByText('Pay with MoMo and Airtel Money')).toBeVisible();
  const alts = await page
    .locator('img')
    .evaluateAll((els) => els.map((e) => e.getAttribute('alt')));
  for (const a of alts) expect(a ?? '').not.toMatch(/momo|airtel|mtn/i);
  expect(await hero.locator('.pay-line img, .pay-line svg').count()).toBe(0);
  // No inline SVG other than the decorative route line and icons, all aria-hidden.
  const unhidden = await hero.locator('svg:not([aria-hidden="true"])').count();
  expect(unhidden).toBe(0);
});

test('the phone mockup holds nothing focusable', async ({ page }) => {
  await page.goto('/en/');
  const n = await page
    .locator('#top [data-mockup]')
    .evaluate((el) => el.querySelectorAll('a,button,input,[tabindex]:not([tabindex="-1"])').length);
  expect(n).toBe(0);
  await expect(page.locator('#top [data-mockup]')).toHaveCount(1);
});

test('the pill link has a hit area of at least 44x44 at 390px', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/en/');
  await page.waitForTimeout(700);
  const link = page.locator('#top a[href="#how-it-works"]');
  await expect(link).toHaveText(/Learn more/);
  const hit = await link.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.x + r.width / 2;
    const cy = r.y + r.height / 2;
    const reaches = (x: number, y: number) => {
      const t = document.elementFromPoint(x, y);
      return !!t && (t === el || el.contains(t));
    };
    // Largest box around the centre that still lands on the link.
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
  console.log(`pill hit area: ${hit.w}x${hit.h}`);
  expect(hit.w).toBeGreaterThanOrEqual(44);
  expect(hit.h).toBeGreaterThanOrEqual(44);
  await context.close();
});

for (const width of [1024, 1100, 1200, 1440]) {
  test(`no horizontal scroll at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await context.newPage();
    await page.goto('/en/');
    await page.waitForTimeout(700);
    const w = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(w.scroll).toBeLessThanOrEqual(w.inner);
    await context.close();
  });
}

for (const locale of ['en', 'fr', 'rw']) {
  for (const width of [360, 390]) {
    test(`mockup text stays inside its cards in ${locale} at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 844 } });
      const page = await context.newPage();
      await page.goto(`/${locale}/`);
      await page.waitForTimeout(700);
      const bad = await page.locator('#top [data-mockup]').evaluate((root) => {
        const frame = root.getBoundingClientRect().right;
        const out: string[] = [];
        const cards = Array.from(root.firstElementChild!.children) as HTMLElement[];
        for (const card of cards) {
          const limit = Math.min(card.getBoundingClientRect().right, frame) + 1;
          for (const el of Array.from(card.querySelectorAll('*'))) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > limit) out.push(`${el.textContent} ${r.right}>${limit}`);
          }
          const range = document.createRange();
          range.selectNodeContents(card);
          for (const r of Array.from(range.getClientRects())) {
            if (r.width > 0 && r.right > limit) out.push(`text ${r.right}>${limit}`);
          }
        }
        return out;
      });
      expect(bad).toEqual([]);
      await context.close();
    });
  }
}
