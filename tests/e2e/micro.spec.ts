import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Micro-interactions. R83 brought motion with the scroll. R85 (Daniel): "remove all the micro
 * interactions... except the one on the dashes section, and then the images beside those dashes",
 * and on the "one app" cards: "when we hover on the card, we do the arrow stuff, and then also the
 * card kind of like tilts to the right for a bit, and then... a shadowy different green card...
 * kind of like it's stacked". R88: "the tilt is a bit much, remove it". So: Tickets keeps its
 * scroll-in motion, the dashed routes keep flowing, the four bento cards' arrows answer a mouse,
 * and nothing else moves.
 */

const num = (v: string) => (v === 'none' ? 1 : parseFloat(v));
const scaleOf = (l: Locator) => l.evaluate((el) => getComputedStyle(el).scale).then(num);
const style = (l: Locator, prop: 'rotate' | 'translate' | 'opacity' | 'backgroundColor') =>
  l.evaluate((el, p) => getComputedStyle(el)[p], prop);
/** How far an element is zoomed by its transform (R93's photo zoom); 1 when it has none. */
const zoomOf = (l: Locator) =>
  l.evaluate((el) => {
    const t = getComputedStyle(el).transform;
    return t === 'none' ? 1 : new DOMMatrix(t).a;
  });
const ready = (page: Page) =>
  page.locator('html[data-motion-ready]').waitFor({ state: 'attached' });

const CARDS = ['save', 'invest', 'tickets', 'circles'] as const;
const card = (page: Page, key: string) => page.locator(`#features li[data-card="${key}"]`);

/** Puts the mouse on the middle of a card's photo, away from its corner arrow. */
async function hoverCard(page: Page, key: string) {
  const photo = card(page, key).locator('[data-card-photo]');
  await photo.scrollIntoViewIfNeeded();
  const b = (await photo.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
}

test.describe('bento cards', () => {
  for (const key of CARDS) {
    test(`the whole ${key} card is one link to its section`, async ({ page }) => {
      await page.goto('/en/');
      const photo = card(page, key).locator('[data-card-photo]');
      await photo.scrollIntoViewIfNeeded();
      const b = (await photo.boundingBox())!;
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      // The photo, the words, the icon: anywhere on the card is the card's link.
      expect(
        await page.evaluate(
          ([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'),
          [x, y],
        ),
      ).toBe(`#${key}`);
      await page.mouse.click(x, y);
      await expect(page).toHaveURL(new RegExp(`#${key}$`));
    });
  }

  test('one link per card, still named for its section', async ({ page }) => {
    await page.goto('/en/');
    for (const key of CARDS) {
      const links = card(page, key).getByRole('link');
      await expect(links).toHaveCount(1);
      await expect(links).toHaveAttribute('aria-label', /^More about /);
    }
  });
});

test.describe('bento cards under a mouse (R85, R88)', () => {
  test.skip(({ isMobile }) => isMobile, 'hover needs a mouse');

  // R88, Daniel: "the tilt is a bit much, remove it". The card stays square and still, with
  // nothing behind it (the green card only showed because the card tilted off it); the arrow
  // stays.
  const still = async (c: Locator) => {
    expect(await style(c, 'rotate')).toBe('none');
    expect(await style(c, 'translate')).toBe('none');
    expect(await scaleOf(c)).toBe(1);
    await expect(c.locator('[data-card-face], [data-card-back]')).toHaveCount(0);
  };

  for (const key of CARDS) {
    test(`${key}: the card stays still and the arrow flies out and back in`, async ({ page }) => {
      await page.goto('/en/');
      const c = card(page, key);
      const chip = c.locator('[data-chip-face]');
      const out = c.locator('[data-arrow="out"]');
      const into = c.locator('[data-arrow="in"]');
      // At rest: one arrow in the chip, its twin waiting outside.
      expect(await style(out, 'translate')).toBe('none');
      expect(await style(into, 'translate')).not.toBe('none');
      const restChip = await style(chip, 'backgroundColor');

      await hoverCard(page, key);
      await expect.poll(() => style(out, 'translate')).not.toBe('none');
      await expect.poll(() => style(into, 'translate')).toBe('none');
      await expect.poll(() => scaleOf(chip)).toBeGreaterThan(1);
      expect(await style(chip, 'backgroundColor')).not.toBe(restChip);
      await page.waitForTimeout(500);
      await still(c);

      await page.mouse.move(2, 2);
      await expect.poll(() => style(out, 'translate')).toBe('none');
      await expect.poll(() => style(chip, 'backgroundColor')).toBe(restChip);
    });
  }

  test('the arrow answers and the photo zooms a touch (R93); the icon stays', async ({ page }) => {
    await page.goto('/en/');
    await hoverCard(page, 'invest');
    const c = card(page, 'invest');
    await expect.poll(() => scaleOf(c.locator('[data-chip-face]'))).toBeGreaterThan(1);
    await expect.poll(() => zoomOf(c.locator('[data-card-photo] img'))).toBeGreaterThan(1.02);
    expect(await scaleOf(c.locator('[data-card-icon]'))).toBe(1);
    for (const other of ['save', 'tickets', 'circles']) {
      expect(await scaleOf(card(page, other).locator('[data-chip-face]'))).toBe(1);
      expect(await zoomOf(card(page, other).locator('[data-card-photo] img'))).toBe(1);
    }
  });

  test('under reduced motion the arrow does not travel; the chip still turns green', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const c = card(page, 'save');
    const chip = c.locator('[data-chip-face]');
    const restChip = await style(chip, 'backgroundColor');
    await hoverCard(page, 'save');
    await expect.poll(() => style(chip, 'backgroundColor')).not.toBe(restChip);
    expect(await style(c.locator('[data-arrow="out"]'), 'translate')).toBe('none');
    expect(await scaleOf(chip)).toBe(1);
    await context.close();
  });
});

test.describe('photos under a mouse (R93)', () => {
  test.skip(({ isMobile }) => isMobile, 'hover needs a mouse');

  // Daniel: "if images are hovered on... even though they're not links, let it add a subtle zoom
  // in". Every photo zooms a touch inside its frame; logos, marks and the little faces do not.
  const FRAMES = [
    '#top [data-moment]',
    '#save figure',
    '#tickets [data-m="photo"]',
    '#circles figure',
    '#security figure',
    '#faq figure',
  ];

  async function hoverCentre(page: Page, frame: Locator) {
    await frame.scrollIntoViewIfNeeded();
    const b = (await frame.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  }

  for (const sel of FRAMES) {
    test(`${sel}: the photo zooms in a little and settles back`, async ({ page }) => {
      await page.goto('/en/');
      const frame = page.locator(sel).first();
      const img = frame.locator('img');
      expect(await zoomOf(img)).toBe(1);
      await hoverCentre(page, frame);
      await expect.poll(() => zoomOf(img)).toBeGreaterThan(1.02);
      await page.waitForTimeout(900);
      // Subtle: a few per cent, and the frame keeps its size (the photo is clipped to it).
      expect(await zoomOf(img)).toBeLessThan(1.06);
      expect(await zoomOf(frame)).toBe(1);
      await page.mouse.move(2, 2);
      await expect.poll(() => zoomOf(img)).toBe(1);
    });
  }

  test('logos and the little faces stay as they are', async ({ page }) => {
    await page.goto('/en/');
    for (const sel of ['#invest [data-board] img', '#tickets [data-face]', '#top .pay-line img']) {
      const el = page.locator(sel).first();
      await hoverCentre(page, el);
      await page.waitForTimeout(800);
      const img = (await el.evaluate((n) => n.tagName)) === 'IMG' ? el : el.locator('img');
      expect(await zoomOf(img)).toBe(1);
    }
  });

  test('under reduced motion a photo does not zoom', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const frame = page.locator('#save figure');
    await hoverCentre(page, frame);
    await page.waitForTimeout(800);
    expect(await zoomOf(frame.locator('img'))).toBe(1);
    await context.close();
  });
});

test.describe('motion with the scroll: Tickets only (R85)', () => {
  test('nothing outside Tickets waits for the scroll', async ({ page }) => {
    await page.goto('/en/');
    await ready(page);
    const outside = await page
      .locator('[data-motion], [data-m]')
      .evaluateAll((els) => els.filter((el) => !el.closest('#tickets')).length);
    expect(outside).toBe(0);
    // Below the fold and not yet scrolled to, each is already as it will stay.
    expect(await scaleOf(page.locator('#circles ol li > span').first())).toBe(1);
    expect(await scaleOf(page.locator('#save figure img'))).toBe(1);
    expect(await scaleOf(page.locator('#faq figure img'))).toBe(1);
    expect(await style(page.locator('#security li span').first(), 'rotate')).toBe('none');
    expect(await style(page.locator('#invest [data-board] li').first(), 'translate')).toBe('none');
    expect(await scaleOf(card(page, 'circles').locator('[data-card-icon]'))).toBe(1);
  });

  /** Tickets' groups below the fold wait in their opening pose; scrolled to, they finish and stay. */
  const GROUPS = [
    { name: 'friends', group: '#tickets [data-split]', part: '[data-face] >> nth=2' },
    { name: 'photos', group: '#tickets [role="region"]', part: '[data-m="photo"] img >> nth=1' },
  ];
  for (const g of GROUPS) {
    test(`Tickets ${g.name}: wait below the fold, play once in view, then stay`, async ({
      page,
    }) => {
      await page.goto('/en/');
      await ready(page);
      const group = page.locator(g.group);
      const part = group.locator(g.part);
      await expect(group).not.toHaveAttribute('data-inview', /.*/);
      expect(await scaleOf(part)).not.toBe(1);
      await group.scrollIntoViewIfNeeded();
      await expect(group).toHaveAttribute('data-inview', '');
      await expect.poll(() => scaleOf(part), { timeout: 4000 }).toBe(1);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await group.scrollIntoViewIfNeeded();
      expect(await scaleOf(part)).toBe(1);
    });
  }

  test('the split ticket wiggles once the four friends are in', async ({ page }) => {
    await page.goto('/en/');
    await ready(page);
    const ticket = page.locator('#tickets [data-split-ticket]');
    expect(await ticket.evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.locator('#tickets [data-split]').scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        ticket.evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName)),
      )
      .toContain('ticket-wiggle');
  });

  test('Tickets already on screen at load does not wait or move', async ({ page }) => {
    await page.goto('/en/#tickets');
    await ready(page);
    const region = page.locator('#tickets [role="region"]');
    await expect(region).toHaveAttribute('data-inview', '');
    const img = region.locator('[data-m="photo"] img').first();
    expect(await scaleOf(img)).toBe(1);
    expect(await img.evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test('without scripts everything is in its place', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await expect(page.locator('html[data-motion-ready]')).toHaveCount(0);
    expect(await scaleOf(page.locator('#tickets [data-face]').first())).toBe(1);
    expect(await scaleOf(page.locator('#tickets [data-m="photo"] img').first())).toBe(1);
    await context.close();
  });
});

test.describe('money on the move', () => {
  test('dots flow along the hero, Pay and split-ticket route lines', async ({ page }) => {
    await page.goto('/en/');
    // The partner hub's lines flow too (R95); hub.spec.ts covers those.
    const flows = page.locator('main section:not(#partners) path[data-flow]');
    await expect(flows).toHaveCount(3);
    // The hero's route, from the MoMo and Airtel pill to Lynk (R100; hero-route.spec.ts).
    await expect(page.locator('#top [data-hero-route] path[data-flow]')).toHaveCount(1);
    await expect(page.locator('#features [data-card="pay"] path[data-flow]')).toHaveCount(1);
    await expect(page.locator('#tickets [data-split] path[data-flow]')).toHaveCount(1);
    for (const p of await flows.all()) {
      expect(await p.evaluate((el) => el.getAnimations().length)).toBeGreaterThanOrEqual(1);
    }
  });
});

test('under reduced motion nothing waits and nothing moves', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html[data-motion-ready]')).toHaveCount(0);
  for (const p of await page.locator('path[data-flow]').all()) {
    expect(await p.evaluate((el) => el.getAnimations().length)).toBe(0);
  }
  expect(await scaleOf(page.locator('#tickets [data-face]').first())).toBe(1);
  expect(await scaleOf(page.locator('#tickets [data-m="photo"] img').first())).toBe(1);
  await context.close();
});
