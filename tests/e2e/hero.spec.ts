import { expect, test, type Page } from '@playwright/test';

const H1 = 'Save, invest and much more. All in one app.';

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

test('hero intro animates only the kicker, form and photo', async ({ page }) => {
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

/** The colour as painted over the hero's green: canvas resolves any CSS colour and its alpha. */
const paintedContrast = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector)!;
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string) => {
      c.fillStyle = color;
      c.fillRect(0, 0, 1, 1);
      return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
    };
    const bg = paint(getComputedStyle(document.getElementById('top')!).backgroundColor);
    const fg = paint(getComputedStyle(el).color);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
    return (hi + 0.05) / (lo + 0.05);
  }, selector);

test('the lead is on the type scale, soft white on the green: 20px from 1280px, 18px at 360px', async ({
  browser,
}) => {
  for (const [width, size] of [
    [1440, '20px'],
    [360, '18px'],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const lead = page.locator('#top .hero-lead');
    await expect(lead).toHaveCSS('font-size', size);
    expect(await paintedContrast(page, '#top .hero-lead')).toBeGreaterThanOrEqual(7);
    await context.close();
  }
});

test('the hero is the brand green, edge to edge, running under the nav (R58, Daniel)', async ({
  page,
}) => {
  await page.goto('/en/');
  const box = await page.evaluate(() => {
    const top = document.getElementById('top')!;
    const r = top.getBoundingClientRect();
    return {
      bg: getComputedStyle(top).backgroundColor,
      left: r.left,
      width: r.width,
      top: r.top,
      vw: document.documentElement.clientWidth,
    };
  });
  // green-900: hsl(156 64% 15%)
  expect(box.bg).toBe('rgb(14, 63, 43)');
  expect(box).toMatchObject({ left: 0, top: 0, width: box.vw });
  expect(await paintedContrast(page, '#top h1 > span:first-child')).toBeGreaterThanOrEqual(7);
  expect(await paintedContrast(page, '#top h1 > span:last-child')).toBeGreaterThanOrEqual(4.5);
});

test('the Join button is a green-500 pill: bold green-950 label, an arrow that leans in on hover (Daniel)', async ({
  page,
}, info) => {
  await page.goto('/en/');
  const btn = page.locator('#waitlist-hero button[type="submit"]');
  const s = await btn.evaluate((el) => {
    const c = getComputedStyle(el);
    return {
      bg: c.backgroundColor,
      color: c.color,
      weight: Number(c.fontWeight),
      radius: parseFloat(c.borderTopLeftRadius),
      height: el.getBoundingClientRect().height,
    };
  });
  expect({ bg: s.bg, color: s.color }).toEqual({
    bg: 'rgb(20, 184, 118)',
    color: 'rgb(9, 37, 26)',
  });
  expect(s.weight).toBeGreaterThanOrEqual(600);
  expect(s.radius).toBeGreaterThanOrEqual(s.height / 2);
  expect(s.height).toBeGreaterThanOrEqual(48);
  await expect(btn).toHaveText('Join the waitlist');
  const arrow = btn.locator('svg[data-button-arrow]');
  await expect(arrow).toHaveAttribute('aria-hidden', 'true');
  // Tailwind v4 moves it with the translate property, not transform: "none" or "4px 0px".
  const shift = () =>
    arrow.evaluate((el) => {
      const v = getComputedStyle(el).translate;
      return v === 'none' ? 0 : parseFloat(v);
    });
  expect(await shift()).toBe(0);
  // Touch screens have no hover (Tailwind wraps hover: in @media (hover: hover)): no stuck lean.
  if (info.project.name === 'mobile') return;
  await btn.hover();
  await expect.poll(shift).toBeGreaterThan(1);
});

test('the nav Join is the same pill, smaller', async ({ page }) => {
  await page.goto('/en/');
  const join = page.locator('#site-nav').getByRole('link', { name: /Join/ });
  const s = await join.evaluate((el) => ({
    radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
    height: el.getBoundingClientRect().height,
    weight: Number(getComputedStyle(el).fontWeight),
  }));
  expect(s.radius).toBeGreaterThanOrEqual(s.height / 2);
  expect(s.weight).toBeGreaterThanOrEqual(600);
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
  // Screen readers get the whole sentence (Daniel's, R72); the visible words are "Pay straight from".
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
  expect(spoken).toBe('Pay straight from MTN MoMo or Airtel Money');
  // The marks are files, never inline third-party SVG; every SVG left in the hero is decorative.
  expect(await line.locator('svg').count()).toBe(0);
  expect(await page.locator('#top svg:not([aria-hidden="true"])').count()).toBe(0);
});

test('the Rwanda flag sits in the kicker and in the +250 chip, hidden from assistive tech', async ({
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

test("the kicker is plain text: no pill, no link (B's restraint)", async ({ page }) => {
  await page.goto('/en/');
  const kicker = page.locator('#top p', { hasText: 'Coming soon in Rwanda' });
  await expect(kicker).toHaveCount(1);
  await expect(kicker.locator('a')).toHaveCount(0);
  const look = await kicker.evaluate((el) => {
    const c = getComputedStyle(el);
    return { bg: c.backgroundColor, border: c.borderTopWidth };
  });
  expect(look).toEqual({ bg: 'rgba(0, 0, 0, 0)', border: '0px' });
  expect(await paintedContrast(page, '#top [data-intro="0"]')).toBeGreaterThanOrEqual(4.5);
});

test('there is no phone mockup anywhere on the page (Daniel, R43)', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('[data-mockup], [data-phone-frame]')).toHaveCount(0);
  await expect(page.getByText('Wallet balance')).toHaveCount(0);
});

// Daniel: "update the hero image to match our new copy", three moments (R74). The order is
// the lead's: savings with your ikimina, Rwandan shares and bonds, the concerts you love.
const MOMENTS = [
  { key: 'circle', caption: 'With your ikimina' },
  { key: 'invest', caption: 'Rwandan shares and bonds' },
  { key: 'events', caption: 'Concerts and events' },
] as const;

test('the hero shows three moments, each a real picture: AVIF and WebP, sized, the first loaded first', async ({
  page,
}) => {
  await page.goto('/en/');
  const frame = page.locator('#top [data-hero-photo]');
  const tiles = frame.locator('[data-moment]');
  await expect(tiles).toHaveCount(3);
  for (const [i, { key }] of MOMENTS.entries()) {
    const tile = tiles.nth(i);
    await expect(tile).toHaveAttribute('data-moment', key);
    const picture = tile.locator('picture');
    await expect(picture.locator('source[type="image/avif"]')).toHaveCount(1);
    await expect(picture.locator('source[type="image/webp"]')).toHaveCount(1);
    const img = picture.locator('img');
    await expect(img).toHaveAttribute('width', /^\d+$/);
    await expect(img).toHaveAttribute('height', /^\d+$/);
    // Each says what it shows; none names a place the photo wasn't taken (no unsigned claims).
    await expect(img).toHaveAttribute('alt', /\w{4,}/);
    await expect(img).not.toHaveAttribute('alt', /Kigali|Rwanda/);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  const first = tiles.first().locator('img');
  await expect(first).toHaveAttribute('loading', 'eager');
  await expect(first).toHaveAttribute('fetchpriority', 'high');
});

test('the three moments: the circle across the top, two side by side below, in a 4:5 frame on desktop and a square on phones', async ({
  page,
}, info) => {
  await page.goto('/en/');
  await page.waitForTimeout(700); // let the fade-up settle so the boxes are final
  const m = await page.locator('#top [data-hero-photo]').evaluate((el) => {
    const f = el.getBoundingClientRect();
    const t = [...el.querySelectorAll('[data-moment]')].map((n) => {
      const r = n.getBoundingClientRect();
      return {
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        radius: parseFloat(getComputedStyle(n).borderTopLeftRadius),
      };
    });
    return { ratio: f.width / f.height, fw: f.width, fx: f.left, t };
  });
  expect(m.ratio).toBeCloseTo(info.project.name === 'desktop' ? 0.8 : 1, 1);
  const [circle, invest, events] = m.t;
  expect(Math.abs(circle.w - m.fw)).toBeLessThanOrEqual(1);
  expect(invest.y).toBeGreaterThan(circle.y + circle.h);
  expect(Math.abs(invest.y - events.y)).toBeLessThanOrEqual(1);
  expect(events.x).toBeGreaterThan(invest.x + invest.w);
  expect(Math.abs(invest.w - events.w)).toBeLessThanOrEqual(1);
  // The circle is the biggest moment.
  expect(circle.w * circle.h).toBeGreaterThan(invest.w * invest.h);
  for (const t of m.t) expect(t.radius).toBeGreaterThanOrEqual(12);
});

test('each moment has a soft gradient and its caption on it, words a screen reader hears too', async ({
  page,
}) => {
  await page.goto('/en/');
  const tiles = page.locator('#top [data-hero-photo] [data-moment]');
  for (const [i, { caption }] of MOMENTS.entries()) {
    const tile = tiles.nth(i);
    const scrim = await tile
      .locator('[data-photo-scrim]')
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(scrim).toContain('linear-gradient');
    const cap = tile.locator('[data-photo-caption]');
    await expect(cap).toHaveText(caption);
    await expect(cap).not.toHaveAttribute('aria-hidden', 'true');
    // It sits in the tile's lower part, where the gradient is darkest.
    const where = await tile.evaluate((el) => {
      const t = el.getBoundingClientRect();
      const c = el.querySelector('[data-photo-caption]')!.getBoundingClientRect();
      return (c.top - t.top) / t.height;
    });
    expect(where).toBeGreaterThan(0.5);
  }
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
  for (const width of [320, 360, 390, 768]) {
    test(`the hero fits, photo included, without sideways scroll in ${locale} at ${width}px`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: { width, height: 844 } });
      const page = await context.newPage();
      await page.goto(`/${locale}/`);
      const out = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        return Array.from(document.querySelectorAll('#top *'))
          .filter((el) => el.getBoundingClientRect().right > vw + 0.5)
          .map((el) => el.tagName);
      });
      expect(out).toEqual([]);
      await context.close();
    });
  }
}

for (const locale of ['en', 'fr', 'rw']) {
  for (const width of [390, 1440]) {
    test(`the consent box sits centred on its text's first line, in ${locale} at ${width}px (Daniel)`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto(`http://localhost:4173/${locale}/`);
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(() => {
        const box = document.querySelector('#waitlist-hero input[name=consent]')!;
        const text = box.nextElementSibling!;
        const range = document.createRange();
        range.selectNodeContents(text);
        const line = range.getClientRects()[0];
        const b = box.getBoundingClientRect();
        const card = document.querySelector('#waitlist-hero [data-phone-card]')!;
        return {
          box: b.top + b.height / 2,
          line: line.top + line.height / 2,
          left: b.left,
          cardLeft: card.getBoundingClientRect().left,
        };
      });
      expect(Math.abs(m.box - m.line)).toBeLessThanOrEqual(0.5);
      // Its left edge lines up with the phone card and the button above and below it.
      expect(Math.abs(m.left - m.cardLeft)).toBeLessThanOrEqual(0.5);
      await context.close();
    });
  }
}

for (const width of [1024, 1280, 1440]) {
  test(`the route line ends behind the photos, never sticking out past them, at ${width}px (R74)`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => {
      const path = document.querySelector<SVGPathElement>('#top .route-line')!;
      const end = path.getPointAtLength(path.getTotalLength());
      const p = new DOMPoint(end.x, end.y).matrixTransform(path.getScreenCTM()!);
      const f = document.querySelector('#top [data-hero-photo]')!.getBoundingClientRect();
      return { x: p.x, left: f.left, right: f.right };
    });
    expect(m.x).toBeGreaterThan(m.left);
    expect(m.x).toBeLessThan(m.right - 8);
    await context.close();
  });
}

test('every button shows the pointer cursor, as a link does (Daniel)', async ({ page }) => {
  await page.goto('/en/');
  const join = page.locator('#waitlist-hero button[type="submit"]');
  await expect(join).toHaveCSS('cursor', 'pointer');
  // Tailwind v4 leaves buttons on the arrow; none of ours may be.
  const arrows = await page.evaluate(() =>
    [...document.querySelectorAll('button:not(:disabled)')]
      .filter((b) => getComputedStyle(b).cursor !== 'pointer')
      .map((b) => b.outerHTML.slice(0, 80)),
  );
  expect(arrows).toEqual([]);
});
