import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * The hero's route (R100). Daniel: "there is a particular SVG path that when you refresh, it draws
 * itself. It's being overlapped by the images... it doesn't make sense the way it is right now...
 * make this entire flow a bit visible, a bit known, a bit popped". One payment's route: from the
 * MTN MoMo and Airtel Money pill, through the gaps between the photos, to Lynk where the three
 * photos meet; each photo lights up as the money reaches it.
 */

const BASE = 'http://localhost:4173';

async function open(browser: Browser, width: number, height: number, locale = 'en') {
  const context = await browser.newContext({ viewport: { width, height }, baseURL: BASE });
  const page = await context.newPage();
  await page.goto(`/${locale}/`);
  return { context, page };
}

/** Waits for the drawn route, then returns its points on screen every 3px, end included. */
async function routePoints(page: Page) {
  await expect(page.locator('#top [data-hero-route]')).toHaveAttribute('data-drawn', '', {
    timeout: 6000,
  });
  return page.evaluate(() => {
    const path = document.querySelector<SVGPathElement>('#top [data-route-track]')!;
    const m = path.getScreenCTM()!;
    const L = path.getTotalLength();
    const at = (s: number) => {
      const p = path.getPointAtLength(s);
      const q = new DOMPoint(p.x, p.y).matrixTransform(m);
      return [q.x, q.y] as [number, number];
    };
    const pts: [number, number][] = [];
    for (let s = 0; s < L; s += 3) pts.push(at(s));
    pts.push(at(L));
    return pts;
  });
}

const boxOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    });

// Tests that set their own screen size need one run, not one per project.
test.describe('at set sizes', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'sets its own viewport');
  });

  for (const [width, height] of [
    [1280, 800],
    [1024, 768],
    [390, 844],
  ] as const) {
    test(`Lynk sits where the three photos meet, on top, at ${width}px`, async ({ browser }) => {
      const { context, page } = await open(browser, width, height);
      const hub = page.locator('#top [data-hero-photo] [data-hero-hub]');
      await expect(hub).toHaveAttribute('aria-hidden', 'true');
      await expect(hub.locator('svg')).toHaveCount(1);
      await hub.scrollIntoViewIfNeeded();
      const m = await page.evaluate(() => {
        const hub = document.querySelector('#top [data-hero-hub]')!.getBoundingClientRect();
        const t = [...document.querySelectorAll('#top [data-moment]')].map((el) =>
          el.getBoundingClientRect(),
        );
        const cx = hub.left + hub.width / 2;
        const cy = hub.top + hub.height / 2;
        return {
          cx,
          cy,
          size: hub.width,
          gapX: (t[1].right + t[2].left) / 2,
          gapY: (t[0].bottom + t[1].top) / 2,
          onTop: !!document.elementFromPoint(cx, cy)?.closest('[data-hero-hub]'),
        };
      });
      expect(Math.abs(m.cx - m.gapX)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(m.cy - m.gapY)).toBeLessThanOrEqual(1.5);
      expect(m.size).toBeGreaterThanOrEqual(40);
      expect(m.onTop).toBe(true);
      await context.close();
    });
  }

  for (const locale of ['en', 'fr', 'rw']) {
    for (const [width, height] of [
      [1024, 768],
      [390, 844],
    ] as const) {
      test(`Lynk never covers a photo's words, ${locale} at ${width}px`, async ({ browser }) => {
        const { context, page } = await open(browser, width, height, locale);
        const hits = await page.evaluate(() => {
          const hub = document.querySelector('#top [data-hero-hub]')!.getBoundingClientRect();
          return [...document.querySelectorAll('#top [data-photo-caption]')].filter((cap) => {
            const range = document.createRange();
            range.selectNodeContents(cap);
            return [...range.getClientRects()].some(
              (r) =>
                r.right > hub.left - 4 &&
                r.left < hub.right + 4 &&
                r.bottom > hub.top - 4 &&
                r.top < hub.bottom + 4,
            );
          }).length;
        });
        expect(hits).toBe(0);
        await context.close();
      });
    }
  }

  for (const [locale, width, height] of [
    ['en', 1280, 800],
    ['en', 1440, 900],
    ['en', 1024, 768],
    ['en', 768, 1024],
    ['en', 390, 844],
    ['rw', 1024, 768],
    ['rw', 390, 844],
    ['fr', 390, 844],
  ] as const) {
    test(`the route runs from the MoMo and Airtel pill to Lynk, ${locale} at ${width}px`, async ({
      browser,
    }) => {
      const { context, page } = await open(browser, width, height, locale);
      const pts = await routePoints(page);
      const pill = await boxOf(page, '#top [data-route-start]');
      const hub = await boxOf(page, '#top [data-hero-hub]');
      const [sx, sy] = pts[0];
      const [ex, ey] = pts.at(-1)!;
      // It leaves the pill's right edge, at the pill's height...
      expect(sx).toBeGreaterThan(pill.right + 2);
      expect(sx).toBeLessThan(pill.right + 16);
      expect(Math.abs(sy - (pill.top + pill.bottom) / 2)).toBeLessThanOrEqual(1);
      // ...and ends under Lynk's centre.
      expect(Math.abs(ex - (hub.left + hub.right) / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(ey - (hub.top + hub.bottom) / 2)).toBeLessThanOrEqual(1);
      await context.close();
    });

    test(`the route never crosses a photo, the form or the words, ${locale} at ${width}px`, async ({
      browser,
    }) => {
      const { context, page } = await open(browser, width, height, locale);
      const pts = await routePoints(page);
      const boxes = await page.evaluate(() => {
        const box = (el: Element, inset = 0) => {
          const r = el.getBoundingClientRect();
          const name = el.getAttribute('data-moment') ?? el.tagName.toLowerCase();
          return {
            name,
            left: r.left + inset,
            top: r.top + inset,
            right: r.right - inset,
            bottom: r.bottom - inset,
          };
        };
        // Text is measured by its words, not its block.
        const words = (el: Element) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = range.getBoundingClientRect();
          return {
            name: el.tagName.toLowerCase(),
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
          };
        };
        const q = (s: string) => [...document.querySelectorAll(s)];
        return {
          hub: box(document.querySelector('#top [data-hero-hub]')!),
          obstacles: [
            ...q('#top [data-moment]').map((el) => box(el, 1)),
            ...q('#top h1, #top .hero-lead, #top .hero-intro > p:first-child').map(words),
            ...q('#waitlist-hero .phone-card, #waitlist-hero button[type="submit"]').map((el) =>
              box(el),
            ),
            ...q('#top .pay-line > span').map((el) => box(el)),
          ],
        };
      });
      const inside = (
        b: { left: number; top: number; right: number; bottom: number },
        x: number,
        y: number,
      ) => x > b.left && x < b.right && y > b.top && y < b.bottom;
      const crossings = pts
        .filter(([x, y]) => !inside(boxes.hub, x, y))
        .flatMap(([x, y]) => boxes.obstacles.filter((b) => inside(b, x, y)).map((b) => b.name));
      expect([...new Set(crossings)]).toEqual([]);
      await context.close();
    });
  }

  test('the route is drawn like the other routes: flowing dots from a green port', async ({
    browser,
  }) => {
    const { context, page } = await open(browser, 1280, 800);
    await routePoints(page);
    const track = page.locator('#top [data-route-track]');
    await expect(track).toHaveAttribute('data-flow', '');
    await expect(track).toHaveAttribute('stroke-dasharray', '2 4');
    await expect(track).toHaveAttribute('stroke-width', '1.5');
    await expect(page.locator('#top [data-route-port]')).toHaveCount(1);
    await expect(page.locator('#top [data-route-packet]')).toHaveCount(1);
    await context.close();
  });

  test('reduced motion: the route is drawn and still, and nothing lights up', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      baseURL: BASE,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/en/');
    await expect(page.locator('#top [data-hero-route]')).toHaveAttribute('data-drawn', '');
    await expect(page.locator('#top [data-route-reveal]')).toHaveAttribute(
      'stroke-dashoffset',
      '0',
    );
    await page.waitForTimeout(3500);
    const moving = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) =>
            ((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest?.(
              '[data-hero-route], [data-hero-hub], [data-moment]',
            ),
          ).length,
    );
    expect(moving).toBe(0);
    await expect(page.locator('#top [data-moment][data-lit]')).toHaveCount(0);
    await context.close();
  });

  test('without JavaScript Lynk still sits between the photos, with no route', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      baseURL: BASE,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto('/en/');
    await expect(page.locator('#top [data-hero-hub]')).toBeVisible();
    await expect(page.locator('#top [data-route-track]')).toHaveCount(0);
    await context.close();
  });
});

/** Records each Lynk ping ("hub") and each photo that lights, in order. */
async function recordLights(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __lights: string[] };
    w.__lights = [];
    new MutationObserver((list) => {
      for (const m of list) {
        const el = m.target as Element;
        // Only a flag going on: not one coming off, nor one put back on in the same breath.
        if (m.oldValue !== null || !el.hasAttribute(m.attributeName!)) continue;
        w.__lights.push(m.attributeName === 'data-ping' ? 'hub' : el.getAttribute('data-moment')!);
      }
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-lit', 'data-ping'],
      attributeOldValue: true,
    });
  });
}
const lights = (page: Page) =>
  page.evaluate(() => (window as unknown as { __lights: string[] }).__lights);

test('on load the route draws itself to Lynk, then the three photos light in turn', async ({
  page,
}) => {
  await recordLights(page);
  await page.goto('/en/');
  await expect
    .poll(() => lights(page).then((l) => l.slice(0, 4)), { timeout: 6000 })
    .toEqual(['hub', 'circle', 'invest', 'events']);
});

test.describe('after the intro', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'timing, once is enough');
  });

  test('money keeps arriving: Lynk pings and one photo lights at a time', async ({ page }) => {
    test.setTimeout(45_000);
    await recordLights(page);
    await page.goto('/en/');
    await expect
      .poll(() => lights(page).then((l) => l.slice(4, 8)), { timeout: 20_000 })
      .toEqual(['hub', 'circle', 'hub', 'invest']);
  });

  test('typing a number pauses it; leaving the field lets it go on', async ({ page }) => {
    test.setTimeout(45_000);
    await recordLights(page);
    await page.goto('/en/');
    await expect.poll(() => lights(page).then((l) => l.length), { timeout: 6000 }).toBe(4);
    await page.locator('#waitlist-hero input[type="tel"]').focus();
    await expect(page.locator('#top [data-hero-route]')).toHaveAttribute('data-paused', '');
    await page.waitForTimeout(8000);
    expect(await lights(page).then((l) => l.length)).toBe(4);
    await page.locator('#waitlist-hero input[type="tel"]').blur();
    await expect(page.locator('#top [data-hero-route]')).not.toHaveAttribute('data-paused', '');
    await expect
      .poll(() => lights(page).then((l) => l.length), { timeout: 12_000 })
      .toBeGreaterThan(4);
  });
});
