import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Micro-interactions. R83 brought motion with the scroll. R85 (Daniel): "remove all the micro
 * interactions... except the one on the dashes section, and then the images beside those dashes",
 * and on the "one app" cards: "when we hover on the card, we do the arrow stuff, and then also the
 * card kind of like tilts to the right for a bit, and then... a shadowy different green card...
 * kind of like it's stacked". So: Tickets keeps its scroll-in motion, the dashed routes keep
 * flowing, the four bento link cards answer a mouse, and nothing else moves.
 */

const num = (v: string) => (v === 'none' ? 1 : parseFloat(v));
const scaleOf = (l: Locator) => l.evaluate((el) => getComputedStyle(el).scale).then(num);
const style = (l: Locator, prop: 'rotate' | 'translate' | 'opacity' | 'backgroundColor') =>
  l.evaluate((el, p) => getComputedStyle(el)[p], prop);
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

test.describe('bento cards under a mouse (R85)', () => {
  test.skip(({ isMobile }) => isMobile, 'hover needs a mouse');

  for (const key of CARDS) {
    test(`${key}: the card tilts right over a green card, and the arrow flies out and back in`, async ({
      page,
    }) => {
      await page.goto('/en/');
      const c = card(page, key);
      const face = c.locator('[data-card-face]');
      const back = c.locator('[data-card-back]');
      const chip = c.locator('[data-chip-face]');
      const out = c.locator('[data-arrow="out"]');
      const into = c.locator('[data-arrow="in"]');
      // At rest: square on, nothing behind, one arrow in the chip and its twin waiting outside.
      expect(await style(face, 'rotate')).toBe('none');
      expect(await style(back, 'opacity')).toBe('0');
      expect(await style(out, 'translate')).toBe('none');
      expect(await style(into, 'translate')).not.toBe('none');
      const restChip = await style(chip, 'backgroundColor');

      await hoverCard(page, key);
      // The wide Save card tilts half as far, so its corners travel about as far as the others'.
      const [tilt, counter] = key === 'save' ? ['1deg', '-0.75deg'] : ['2deg', '-1.5deg'];
      await expect.poll(() => style(face, 'rotate')).toBe(tilt);
      await expect.poll(() => style(back, 'opacity')).toBe('1');
      expect(await style(back, 'rotate')).toBe(counter);
      await expect.poll(() => style(out, 'translate')).not.toBe('none');
      await expect.poll(() => style(into, 'translate')).toBe('none');
      await expect.poll(() => scaleOf(chip)).toBeGreaterThan(1);
      expect(await style(chip, 'backgroundColor')).not.toBe(restChip);
      // The card the mouse is on is the one hovered: its frame stays put while the face tilts.
      expect(await style(c, 'rotate')).toBe('none');

      await page.mouse.move(2, 2);
      await expect.poll(() => style(face, 'rotate')).toBe('none');
      await expect.poll(() => style(back, 'opacity')).toBe('0');
      await expect.poll(() => style(out, 'translate')).toBe('none');
      await expect.poll(() => style(chip, 'backgroundColor')).toBe(restChip);
    });
  }

  test('only the hovered card moves; its photo and icon stay as they are', async ({ page }) => {
    await page.goto('/en/');
    await hoverCard(page, 'invest');
    await expect
      .poll(() => style(card(page, 'invest').locator('[data-card-face]'), 'rotate'))
      .toBe('2deg');
    for (const other of ['save', 'tickets', 'circles']) {
      expect(await style(card(page, other).locator('[data-card-face]'), 'rotate')).toBe('none');
    }
    const c = card(page, 'invest');
    expect(await scaleOf(c.locator('[data-card-photo] img'))).toBe(1);
    expect(await scaleOf(c.locator('[data-card-icon]'))).toBe(1);
    // The Pay card is not a link, so it does not answer the mouse.
    await expect(card(page, 'pay').locator('[data-card-face], [data-card-back]')).toHaveCount(0);
  });

  test('under reduced motion nothing tilts or travels; the chip still turns green', async ({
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
    expect(await style(c.locator('[data-card-face]'), 'rotate')).toBe('none');
    expect(await style(c.locator('[data-card-back]'), 'opacity')).toBe('0');
    expect(await style(c.locator('[data-arrow="out"]'), 'translate')).toBe('none');
    expect(await scaleOf(chip)).toBe(1);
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
  test('dots flow along the Pay and split-ticket route lines', async ({ page }) => {
    await page.goto('/en/');
    const flows = page.locator('path[data-flow]');
    await expect(flows).toHaveCount(2);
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
