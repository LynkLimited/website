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

for (const locale of ['en', 'fr', 'rw']) {
  test(`the whole phone card sits above the fold at 390x844 in ${locale}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`/${locale}/`);
    await page.waitForTimeout(700); // let the fade-up settle so the box is final
    const card = await page.locator('#waitlist-hero [data-phone-card]').boundingBox();
    expect(card).not.toBeNull();
    console.log(`${locale} phone card bottom: ${card!.y + card!.height}`);
    expect(card!.y + card!.height).toBeLessThan(844);
    await context.close();
  });

  test(`the +250 chip and 788 123 456 share one row at 360px in ${locale}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const page = await context.newPage();
    await page.goto(`/${locale}/`);
    await page.waitForTimeout(700);
    const input = page.locator('#waitlist-hero [data-field="phone"]');
    await input.fill('788 123 456');
    const fit = await page.evaluate(() => {
      const card = document.querySelector('#waitlist-hero [data-phone-card]')!;
      const chip = document.querySelector('#waitlist-hero-prefix')!.getBoundingClientRect();
      const field = document.querySelector<HTMLInputElement>(
        '#waitlist-hero [data-field="phone"]',
      )!;
      const box = field.getBoundingClientRect();
      const frame = card.getBoundingClientRect();
      return {
        sameRow: chip.bottom > box.top && chip.top < box.bottom,
        chipBeforeField: chip.right <= box.left,
        // The whole value is visible: nothing scrolled out of the field.
        noOverflow: field.scrollWidth <= field.clientWidth,
        inside: frame.left <= chip.left && box.right <= frame.right,
        noPageScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    expect(fit).toEqual({
      sameRow: true,
      chipBeforeField: true,
      noOverflow: true,
      inside: true,
      noPageScroll: true,
    });
    await context.close();
  });
}

// French runs about 46% longer than English; its sign-up button must still be in the first screen.
for (const { width, height } of [
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 360, height: 740 },
]) {
  test(`the French submit button sits above the fold at ${width}x${height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto('/fr/');
    await page.waitForTimeout(700); // let the fade-up settle so the box is final
    const box = (await page.locator('#waitlist-hero button[type="submit"]').boundingBox())!;
    console.log(`fr submit bottom at ${width}x${height}: ${box.y + box.height}`);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    await context.close();
  });
}

// Only short desktop screens trade the air above the pill for the fold; tall ones keep 48px.
for (const { width, height, extra } of [
  { width: 1024, height: 768, extra: 24 },
  { width: 1280, height: 800, extra: 24 },
  { width: 1440, height: 900, extra: 48 },
  { width: 1920, height: 1080, extra: 48 },
]) {
  test(`the hero's top padding is the nav plus ${extra}px at ${width}x${height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto('/en/');
    // Section puts its className on the rail inside the <section>.
    const rail = page.locator('#top > .rail');
    const pad = await rail.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
    expect(pad).toBe(64 + extra);
    await context.close();
  });
}

test('each tone of the h1 sits on its own balanced line', async ({ page }) => {
  await page.goto('/en/');
  const h1 = page.getByRole('heading', { level: 1 });
  const tones = await h1.evaluate((el) =>
    Array.from(el.children).map((c) => ({
      display: getComputedStyle(c).display,
      wrap: getComputedStyle(c).getPropertyValue('text-wrap-style'),
    })),
  );
  expect(tones).toEqual([
    { display: 'block', wrap: 'balance' },
    { display: 'block', wrap: 'balance' },
  ]);
});

test('the lead is on the type scale, in body colour: 20px from 1280px, 18px at 360px', async ({
  browser,
}) => {
  for (const [width, size] of [
    [1440, '20px'],
    [360, '18px'],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('/en/');
    const lead = page.locator('#top .hero-lead');
    await expect(lead).toHaveCSS('font-size', size);
    // --body (160 14% 22%), 10.5:1 on bg; the muted grey is the h1's second tone.
    await expect(lead).toHaveCSS('color', 'rgb(48, 64, 59)');
    await context.close();
  }
});

test('the dot grid sits behind the right column on desktop and is off on phones', async ({
  page,
}, info) => {
  await page.goto('/en/');
  const display = await page
    .locator('#top .dot-grid')
    .evaluate((el) => getComputedStyle(el).display);
  expect(display).toBe(info.project.name === 'desktop' ? 'block' : 'none');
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

test('the pay line shows the real MTN MoMo and Airtel Money marks, loaded and same-origin', async ({
  page,
}) => {
  await page.goto('/en/');
  const line = page.locator('#top .pay-line');
  await expect(line).toBeVisible();
  const marks = line.locator('img');
  await expect(marks).toHaveCount(2);
  await expect(marks.nth(0)).toHaveAttribute('alt', 'MTN MoMo');
  await expect(marks.nth(1)).toHaveAttribute('alt', 'Airtel Money');
  // Wait for both to decode, then check they are real pixels from this origin.
  await expect
    .poll(() => marks.evaluateAll((els) => (els as HTMLImageElement[]).every((e) => e.complete)))
    .toBe(true);
  const info = await marks.evaluateAll((els) =>
    (els as HTMLImageElement[]).map((e) => {
      const url = new URL(e.currentSrc || e.src);
      return {
        path: url.pathname,
        sameOrigin: url.origin === location.origin,
        natural: e.naturalWidth,
        height: e.getBoundingClientRect().height,
      };
    }),
  );
  for (const mark of info) {
    expect(mark.path).toMatch(/^\/brands\/[a-z-]+\.png$/);
    expect(mark.sameOrigin).toBe(true);
    expect(mark.natural).toBeGreaterThan(0);
    expect(mark.height).toBeGreaterThanOrEqual(20);
    expect(mark.height).toBeLessThanOrEqual(28);
  }
  // Screen readers get the whole sentence; the visible words are only "Pay with".
  const spoken = await line.evaluate((el) => {
    const parts: string[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) parts.push(node.textContent ?? '');
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const element = node as HTMLElement;
      if (element.getAttribute('aria-hidden') === 'true') return;
      if (element instanceof HTMLImageElement) parts.push(` ${element.alt} `);
      element.childNodes.forEach(walk);
    };
    walk(el);
    return parts.join('').replace(/\s+/g, ' ').trim();
  });
  expect(spoken).toBe('Pay with MTN MoMo and Airtel Money');
  // The marks are files, never inline third-party SVG; every SVG left in the hero is decorative.
  expect(await line.locator('svg').count()).toBe(0);
  expect(await page.locator('#top svg:not([aria-hidden="true"])').count()).toBe(0);
});

test('the Rwanda flag sits in the hero pill and in the +250 chip, hidden from assistive tech', async ({
  page,
}) => {
  await page.goto('/en/');
  const pill = page.locator('#top p', { hasText: 'Coming soon in Rwanda' });
  const chip = page.locator('#waitlist-hero-prefix');
  for (const host of [pill, chip]) {
    const flag = host.locator('svg[data-flag="rw"]');
    await expect(flag).toHaveCount(1);
    await expect(flag).toBeVisible();
    await expect(flag).toHaveAttribute('aria-hidden', 'true');
    await expect(flag).toHaveAttribute('focusable', 'false');
    const box = (await flag.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(18);
    expect(box.width).toBeLessThanOrEqual(24);
    // Round: during the hero intro a transform can leave sub-pixel noise (19.99998 against 20).
    expect(box.height).toBeCloseTo(box.width, 1);
  }
  await expect(chip).toHaveText('+250');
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
