import { expect, test, type Page } from '@playwright/test';

/**
 * Lynk in the middle (R95). Daniel: "a graphics like this, where links sits in the middle and then
 * we show all the possible paths that we can link to... linking to more capital, linking to our
 * ticketing partner, linking to RNIT". Money comes in from mobile money and the bank; it goes on
 * to shares and bonds, funds and tickets. The dashed route lines flow, like the Pay card's.
 */

const PARTNERS = [
  ['mtn', 'MTN MoMo', 'Mobile money', 'in'],
  ['airtel', 'Airtel Money', 'Mobile money', 'in'],
  ['bk', 'BK', 'Bank', 'in'],
  ['mocapital', 'Mo Capital', 'Shares and bonds', 'out'],
  ['rnit', 'RNIT', 'Funds', 'out'],
  ['ticqet', 'Ticqet', 'Tickets', 'out'],
] as const;

const hub = (page: Page) => page.locator('#partners [data-hub]');

type Box = { left: number; top: number; right: number; bottom: number };
const boxOf = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
/** How far a point is from a box's edge (0 when it is on the edge). */
const fromEdge = (p: { x: number; y: number }, b: Box) => {
  const dx = Math.max(b.left - p.x, 0, p.x - b.right);
  const dy = Math.max(b.top - p.y, 0, p.y - b.bottom);
  const outside = Math.hypot(dx, dy);
  if (outside > 0) return outside;
  return Math.min(p.x - b.left, b.right - p.x, p.y - b.top, b.bottom - p.y);
};

test('sits right after the one-app bento, before Circles', async ({ page }) => {
  await page.goto('/en/');
  const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
  const at = ids.indexOf('partners');
  expect(ids[at - 1]).toBe('features');
  expect(ids[at + 1]).toBe('circles');
  await expect(page.locator('#partners h2')).toContainText('Lynk sits in the middle.');
});

test('names each partner and what it brings, as a list', async ({ page }) => {
  await page.goto('/en/');
  const list = hub(page).locator('ul');
  await expect(list).toHaveAttribute('aria-label', 'What Lynk links to');
  const items = list.locator('li[data-partner]');
  await expect(items).toHaveCount(PARTNERS.length);
  for (const [i, [key, name, role, side]] of PARTNERS.entries()) {
    const li = items.nth(i);
    await expect(li).toHaveAttribute('data-partner', key);
    await expect(li).toHaveAttribute('data-side', side);
    await expect(li.locator('[data-partner-name]')).toHaveText(name);
    await expect(li.locator('[data-partner-role]')).toHaveText(role);
  }
});

test('only MTN MoMo and Airtel Money show their marks; the others are names (no logo yet)', async ({
  page,
}) => {
  await page.goto('/en/');
  for (const [key] of PARTNERS) {
    const imgs = hub(page).locator(`li[data-partner="${key}"] img`);
    await expect(imgs).toHaveCount(key === 'mtn' || key === 'airtel' ? 1 : 0);
  }
  // The names are said in words, so the marks are decoration.
  await expect(hub(page).locator('img:not([alt=""])')).toHaveCount(0);
});

for (const width of [1280, 1024, 390]) {
  test(`${width}px: Lynk in the middle, money in on one side and out on the other, nothing cut`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    await hub(page).scrollIntoViewIfNeeded();
    const h = await boxOf(page, '#partners [data-hub]');
    const c = await boxOf(page, '#partners [data-hub-centre]');
    const mid = (b: Box) => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 });
    expect(Math.abs(mid(c).x - mid(h).x)).toBeLessThanOrEqual(2);
    expect(Math.abs(mid(c).y - mid(h).y)).toBeLessThanOrEqual(2);
    const wide = width >= 1024;
    const tiles: Box[] = [c];
    for (const [key, , , side] of PARTNERS) {
      const t = await boxOf(page, `#partners li[data-partner="${key}"] [data-tile]`);
      // Wide: money in on the left, out on the right. Narrow: in above, out below.
      if (wide) {
        if (side === 'in') expect(t.right).toBeLessThan(c.left);
        else expect(t.left).toBeGreaterThan(c.right);
      } else if (side === 'in') expect(t.bottom).toBeLessThan(c.top);
      else expect(t.top).toBeGreaterThan(c.bottom);
      // Inside the diagram, and no two tiles touching.
      expect(t.left).toBeGreaterThanOrEqual(h.left - 1);
      expect(t.right).toBeLessThanOrEqual(h.right + 1);
      for (const o of tiles) {
        const apart =
          t.right <= o.left || o.right <= t.left || t.bottom <= o.top || o.bottom <= t.top;
        expect(apart).toBe(true);
      }
      tiles.push(t);
    }
    // Every name and role fits its tile.
    const cut = await hub(page)
      .locator('[data-tile]')
      .evaluateAll((els) =>
        els
          .filter(
            (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
          )
          .map((el) => el.textContent),
      );
    expect(cut).toEqual([]);
  });

  test(`${width}px: every partner is joined to Lynk by its own line, flowing the way money goes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    await hub(page).scrollIntoViewIfNeeded();
    const centre = await boxOf(page, '#partners [data-hub-centre]');
    const lines = hub(page).locator('svg[data-hub-lines]:visible path[data-line]');
    await expect(lines).toHaveCount(PARTNERS.length);
    for (const [key, , , side] of PARTNERS) {
      const tile = await boxOf(page, `#partners li[data-partner="${key}"] [data-tile]`);
      const [start, end] = await hub(page)
        .locator(`svg[data-hub-lines]:visible path[data-line="${key}"]`)
        .evaluate((el) => {
          const p = el as SVGPathElement;
          const m = p.getScreenCTM()!;
          return [p.getPointAtLength(0), p.getPointAtLength(p.getTotalLength())].map((pt) => {
            const s = new DOMPoint(pt.x, pt.y).matrixTransform(m);
            return { x: s.x, y: s.y };
          });
        });
      // Dots move from start to end: in from the partner to Lynk, out from Lynk to the partner.
      const [atPartner, atLynk] = side === 'in' ? [start, end] : [end, start];
      expect(fromEdge(atPartner, tile), `${key} at its tile`).toBeLessThanOrEqual(3);
      expect(fromEdge(atLynk, centre), `${key} at Lynk`).toBeLessThanOrEqual(3);
    }
    const anim = await lines.first().evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('route-flow');
  });
}

test('under reduced motion the lines hold still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/');
  const names = await page
    .locator('#partners svg[data-hub-lines] path[data-line]')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
  expect(new Set(names)).toEqual(new Set(['none']));
  await context.close();
});

test('reads in French and Kinyarwanda', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator('#partners h2')).toContainText('Lynk au centre.');
  await expect(
    page.locator('#partners li[data-partner="mocapital"] [data-partner-role]'),
  ).toHaveText('Actions et obligations');
  await expect(page.locator('#partners [data-hub] ul')).toHaveAttribute(
    'aria-label',
    'Ce que Lynk relie',
  );
  await page.goto('/rw/');
  await expect(page.locator('#partners h2')).toContainText('Lynk iri hagati.');
  await expect(page.locator('#partners li[data-partner="ticqet"] [data-partner-role]')).toHaveText(
    'Amatike',
  );
});
