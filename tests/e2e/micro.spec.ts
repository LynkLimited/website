import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Micro-animations (R83, Daniel): "fun, relatable and friendly... it doesn't need to be crazy",
 * then "resist the urge to use hovering effects. I truly do not like those." So the motion comes
 * with the scroll, once per group as it comes into view, and the pointer changes nothing. The
 * finished state is the resting state: no scripts, reduced motion, or a group already on screen
 * at load all show it as is.
 */

const num = (v: string) => (v === 'none' ? 1 : parseFloat(v));
const scaleOf = (l: Locator) => l.evaluate((el) => getComputedStyle(el).scale).then(num);
const rotateOf = (l: Locator) =>
  l.evaluate((el) => getComputedStyle(el).rotate).then((v) => (v === 'none' ? 0 : parseFloat(v)));
const bg = (l: Locator) => l.evaluate((el) => getComputedStyle(el).backgroundColor);
const ready = (page: Page) =>
  page.locator('html[data-motion-ready]').waitFor({ state: 'attached' });

const CARDS = ['save', 'invest', 'tickets', 'circles'] as const;
const card = (page: Page, key: string) => page.locator(`#features li[data-card="${key}"]`);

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

test.describe('motion with the scroll', () => {
  /** Groups below the fold wait in their opening pose; scrolled to, they finish and stay. */
  const GROUPS: { name: string; group: string; part: string; rest: 'scale' | 'rotate' }[] = [
    {
      name: 'bento photo',
      group: '#features li[data-card="circles"]',
      part: '[data-m="photo"] img',
      rest: 'scale',
    },
    {
      name: 'bento icon',
      group: '#features li[data-card="circles"]',
      part: '[data-card-icon]',
      rest: 'scale',
    },
    { name: 'Circles steps', group: '#circles ol', part: '[data-m="pop"] >> nth=1', rest: 'scale' },
    { name: 'Circles photo', group: '#circles figure', part: 'img', rest: 'scale' },
    {
      name: 'Save points',
      group: '#save [data-points]',
      part: '[data-m="pop"] >> nth=0',
      rest: 'scale',
    },
    {
      name: 'Tickets friends',
      group: '#tickets [data-split]',
      part: '[data-face] >> nth=2',
      rest: 'scale',
    },
    {
      name: 'Security lock',
      group: '#security li >> nth=0',
      part: '[data-m="lock"]',
      rest: 'rotate',
    },
    { name: 'FAQ photo', group: '#faq figure', part: 'img', rest: 'scale' },
  ];

  for (const g of GROUPS) {
    test(`${g.name}: waits below the fold, plays once in view, then stays`, async ({ page }) => {
      await page.goto('/en/');
      await ready(page);
      const group = page.locator(g.group);
      const part = group.locator(g.part);
      await expect(group).not.toHaveAttribute('data-inview', /.*/);
      // Its opening pose: a photo a little close, an icon small, a lock turned.
      if (g.rest === 'scale') expect(await scaleOf(part)).not.toBe(1);
      else expect(await rotateOf(part)).toBeLessThan(-10);
      await group.scrollIntoViewIfNeeded();
      await expect(group).toHaveAttribute('data-inview', '');
      if (g.rest === 'scale') await expect.poll(() => scaleOf(part), { timeout: 4000 }).toBe(1);
      else await expect.poll(() => rotateOf(part), { timeout: 4000 }).toBe(0);
      // Once only: back to the top and down again, it is simply there.
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await group.scrollIntoViewIfNeeded();
      expect(g.rest === 'scale' ? await scaleOf(part) : await rotateOf(part)).toBe(
        g.rest === 'scale' ? 1 : 0,
      );
    });
  }

  test('the Invest board slides its rows in, one after another', async ({ page }) => {
    await page.goto('/en/');
    await ready(page);
    const rows = page.locator('#invest [data-board] li[data-m="slide"]');
    expect(await rows.count()).toBeGreaterThanOrEqual(5);
    const x = (l: Locator) => l.evaluate((el) => getComputedStyle(el).translate);
    expect(await x(rows.nth(0))).not.toBe('none');
    await page.locator('#invest [data-board]').scrollIntoViewIfNeeded();
    for (const row of await rows.all())
      await expect.poll(() => x(row), { timeout: 4000 }).toBe('none');
  });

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

  test('a group already on screen at load does not wait or move', async ({ page }) => {
    await page.goto('/en/#circles');
    await ready(page);
    const ol = page.locator('#circles ol');
    await expect(ol).toHaveAttribute('data-inview', '');
    const pop = ol.locator('[data-m="pop"]').first();
    expect(await scaleOf(pop)).toBe(1);
    expect(await pop.evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test('the pointer changes nothing (Daniel: no hover effects)', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover needs a fine pointer');
    await page.goto('/en/#features');
    await ready(page);
    const c = card(page, 'save');
    const img = c.locator('[data-card-photo] img');
    const icon = c.locator('[data-card-icon]');
    const chip = c.locator('[data-corner-chip]');
    await expect.poll(() => scaleOf(img)).toBe(1);
    const restChip = await bg(chip);
    const b = (await c.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
    await page.waitForTimeout(900);
    expect(await scaleOf(img)).toBe(1);
    expect(await rotateOf(icon)).toBe(0);
    expect(await bg(chip)).toBe(restChip);
  });

  test('without scripts everything is in its place', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await expect(page.locator('html[data-motion-ready]')).toHaveCount(0);
    expect(await scaleOf(page.locator('#circles ol [data-m="pop"]').first())).toBe(1);
    expect(await scaleOf(page.locator('#faq figure img'))).toBe(1);
    expect(await rotateOf(page.locator('#security [data-m="lock"]').first())).toBe(0);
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
  expect(await scaleOf(page.locator('#circles ol [data-m="pop"]').first())).toBe(1);
  expect(await scaleOf(page.locator('#save figure img'))).toBe(1);
  expect(await rotateOf(page.locator('#security [data-m="lock"]').first())).toBe(0);
  await context.close();
});
