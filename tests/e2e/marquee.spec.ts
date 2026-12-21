import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { positions, pricesDate } from '../../src/components/sections/marquee-bands';
import { formatDayMonth } from '../../src/lib/format';
import { textContrasts } from './helpers/contrast';

const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'));
const catalogues: Record<string, Record<string, Record<string, string>>> = {
  en: load('en'),
  rw: load('rw'),
  fr: load('fr'),
};
const en = catalogues.en;
/** The positions' tag in one language: the RSE and the day its prices closed (R107). */
const prices = (l: 'en' | 'rw' | 'fr') =>
  catalogues[l].marquee.prices.replace('{date}', formatDayMonth(pricesDate, l));

const marquee = (page: Page) => page.locator('[data-marquee]');
const tracks = (page: Page) => marquee(page).locator('.marquee-track');
const toggle = (page: Page) => marquee(page).locator('button[data-marquee-toggle]');

/** The track's CSS animation: its play state, and its offset at two moments of the timeline. */
const motion = (track: Locator) =>
  track.evaluate((el) => {
    const [animation] = el.getAnimations();
    if (!animation) return null;
    const x = (t: number) => {
      animation.currentTime = t;
      return new DOMMatrix(getComputedStyle(el).transform).m41;
    };
    const state = animation.playState;
    const time = animation.currentTime;
    const at1 = x(1000);
    const at2 = x(2000);
    animation.currentTime = time;
    return { state, at1, at2, name: (animation as CSSAnimation).animationName };
  });

const playState = (track: Locator) =>
  track.evaluate((el) => el.getAnimations()[0]?.playState ?? 'none');

test.describe('the marquee', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
  });

  test('sits right after the hero, as one full-bleed band', async ({ page }) => {
    const after = await page.evaluate(
      () =>
        document.getElementById('top')!.nextElementSibling?.hasAttribute('data-marquee') ?? false,
    );
    expect(after).toBe(true);
    const bands = marquee(page).locator('[data-marquee-band]');
    await expect(bands).toHaveCount(1);
    const width = page.viewportSize()!.width;
    for (const band of await bands.all()) {
      const box = (await band.boundingBox())!;
      expect(Math.round(box.x)).toBe(0);
      expect(Math.round(box.width)).toBe(width);
    }
  });

  test('moves the band to the left', async ({ page }) => {
    await expect(tracks(page)).toHaveCount(1);
    const a = await motion(tracks(page).first());
    expect(a?.state).toBe('running');
    // Left: the offset falls over time.
    expect(a!.at2).toBeLessThan(a!.at1);
    await expect(tracks(page).first()).toHaveCSS('animation-direction', 'normal');
  });

  test('sets its words small: 16px on a phone, up to 20px on a wide screen', async ({ page }) => {
    const size = await marquee(page)
      .locator('li')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const width = page.viewportSize()!.width;
    expect(size).toBeGreaterThanOrEqual(16);
    expect(size).toBeLessThanOrEqual(width >= 1280 ? 20 : 17);
  });

  test('carries icons, pattern tiles and the RSE positions', async ({ page }) => {
    const first = marquee(page).locator('ul:not([aria-hidden="true"])');
    await expect(first.locator('[data-marquee-icon]')).toHaveCount(6);
    await expect(first.locator('[data-marquee-pattern]')).toHaveCount(6);
    // R106: no number in the band any more (the +250 phrase is gone) but the prices, under the
    // tag that says where and when they are from (R107).
    const tag = prices('en');
    await expect(first.locator('li', { hasNotText: tag })).not.toContainText([/\d/]);
    const stocks = first.locator('li', { hasText: tag });
    await expect(stocks).toHaveCount(1);
    for (const name of ['BOK', 'MTNR', 'BLR', 'IMR', 'CMR']) {
      await expect(stocks).toContainText(name);
    }
    for (const trend of ['up', 'down', 'flat'] as const) {
      await expect(stocks.locator(`[data-trend="${trend}"]`)).toHaveCount(
        positions.filter((p) => p.trend === trend).length,
      );
    }
    // Each company's own logo.
    await expect(stocks.locator('img')).toHaveCount(5);
  });

  test('fades the words out before they reach the pause button', async ({ page }) => {
    const m = await page.evaluate(() => {
      const band = document.querySelector('[data-marquee-band]')!;
      const fade = getComputedStyle(band, '::after');
      const disc = document.querySelector('.marquee-toggle-disc')!.getBoundingClientRect();
      return {
        content: fade.content,
        solid: parseFloat(fade.width) * 0.66,
        fromRight: band.getBoundingClientRect().right - disc.left,
      };
    });
    expect(m.content).not.toBe('none');
    // The fade is fully solid wherever the disc is.
    expect(m.solid).toBeGreaterThanOrEqual(m.fromRight);
  });

  test('moves with transform only, in a clipped band, so nothing shifts or scrolls', async ({
    page,
  }) => {
    for (const band of await marquee(page).locator('[data-marquee-band]').all()) {
      await expect(band).toHaveCSS('overflow-x', 'clip');
    }
    const box = (await marquee(page).boundingBox())!;
    await page.waitForTimeout(500);
    expect((await marquee(page).boundingBox())!.height).toBe(box.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width,
    );
  });

  test('has a visible pause button of at least 44px that pauses and plays both bands', async ({
    page,
  }) => {
    await expect(toggle(page)).toBeVisible();
    const box = (await toggle(page).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(toggle(page)).toHaveAccessibleName(en.marquee.pause);
    await toggle(page).click();
    await expect(toggle(page)).toHaveAccessibleName(en.marquee.play);
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('paused');
    }
    // Still paused once the pointer and focus have gone elsewhere.
    await page.mouse.move(0, 0);
    await page.locator('#top h1').click();
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('paused');
    }
    // Play works even while the button keeps focus and the pointer.
    await toggle(page).click();
    await expect(toggle(page)).toHaveAccessibleName(en.marquee.pause);
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('running');
    }
  });

  for (const locale of ['rw', 'fr']) {
    test(`labels the pause button in ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}/`);
      await expect(toggle(page)).toHaveAccessibleName(catalogues[locale].marquee.pause);
      await toggle(page).click();
      await expect(toggle(page)).toHaveAccessibleName(catalogues[locale].marquee.play);
    });
  }

  test('pauses on hover', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover needs a mouse');
    await marquee(page).locator('[data-marquee-band]').first().hover();
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('paused');
    }
    await page.mouse.move(5, 5);
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('running');
    }
  });

  test('pauses while keyboard focus is inside it', async ({ page }) => {
    await toggle(page).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(toggle(page)).toBeFocused();
    for (const track of await tracks(page).all()) {
      await expect.poll(() => playState(track)).toBe('paused');
    }
  });

  test('gives assistive tech the list once, every phrase in the page language (R80)', async ({
    page,
  }) => {
    for (const l of ['en', 'rw', 'fr'] as const) {
      await page.goto(`/${l}/`);
      const exposed = marquee(page).locator('ul:not([aria-hidden="true"])');
      await expect(exposed).toHaveCount(1);
      await expect(marquee(page).locator('ul[aria-hidden="true"]')).toHaveCount(2);
      const snapshot = await marquee(page).ariaSnapshot();
      for (const key of ['save', 'invest', 'tickets', 'builtIn', 'comingSoon']) {
        const phrase = catalogues[l].marquee[key];
        expect(snapshot.split(phrase).length - 1, phrase).toBe(1);
        // Daniel: "Don't just do English then Rwanda then French."
        for (const other of ['en', 'rw', 'fr'].filter((o) => o !== l)) {
          const foreign = catalogues[other].marquee[key];
          if (foreign !== phrase) expect(snapshot, foreign).not.toContain(foreign);
        }
      }
      // R106: the +250 phrase is gone (the waitlist field keeps its +250, outside the band).
      expect(snapshot).not.toContain('+250');
      expect(snapshot.split('Ikimina').length - 1).toBe(1);
      expect(snapshot.split(prices(l)).length - 1).toBe(1);
      await expect(exposed.locator('li[lang]')).toHaveCount(0);
    }
  });

  test('all marquee text is at least 4.5:1 on its band', async ({ page }) => {
    const results = await textContrasts(marquee(page));
    expect(results.length).toBeGreaterThanOrEqual(17);
    for (const r of results) {
      expect(r.ratio, `${r.text} (${r.fg} on ${r.bg})`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

test('under reduced motion the band stands still and everything is in view', async ({
  browser,
}) => {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await page.waitForLoadState('networkidle');
    for (const track of await tracks(page).all()) {
      expect(await track.evaluate((el) => el.getAnimations().length)).toBe(0);
    }
    await expect(marquee(page).locator('ul[aria-hidden="true"]').first()).toBeHidden();
    // Nothing to pause, so no button.
    await expect(toggle(page)).toBeHidden();
    const items = marquee(page).locator('ul:not([aria-hidden="true"]) li');
    // 6 phrases, in the page's language only (R80), and the RSE positions.
    expect(await items.count()).toBe(7);
    for (const item of await items.all()) {
      const box = (await item.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await context.close();
  }
});

test('without JavaScript the band still moves and the button is not offered', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://localhost:4173/en/');
  await expect(marquee(page).locator('[data-marquee-band]')).toHaveCount(1);
  await expect(tracks(page).first()).toHaveCSS('animation-name', 'marquee');
  await expect(toggle(page)).toBeHidden();
  await context.close();
});

// R80: one language makes the copy a third shorter; the loop is quicker so the words aren't slower.
for (const [width, min, max] of [
  [390, 38, 56],
  [1440, 50, 62],
] as const) {
  test(`moves at a steady reading pace at ${width}px (about 45 to 56px a second)`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await page.evaluate(() => document.fonts.ready);
    const speed = await page.evaluate(() => {
      const copy = document.querySelector('[data-marquee] .marquee-list')!;
      const track = document.querySelector('[data-marquee] .marquee-track')!;
      return (
        copy.getBoundingClientRect().width / parseFloat(getComputedStyle(track).animationDuration)
      );
    });
    expect(speed).toBeGreaterThanOrEqual(min);
    expect(speed).toBeLessThanOrEqual(max);
    await context.close();
  });
}

for (const width of [320, 390, 1440, 2560]) {
  test(`no horizontal scroll from the marquee at ${width}px, and no gap at the loop`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
      tracks: Array.from(document.querySelectorAll('[data-marquee] .marquee-track')).map((t) =>
        Array.from(t.children).map((u) => u.getBoundingClientRect().width),
      ),
    }));
    expect(m.scroll).toBeLessThanOrEqual(m.inner);
    expect(m.tracks).toHaveLength(1);
    for (const copies of m.tracks) {
      // Identical copies, and the track moves by one of them: the rest must cover the window,
      // or the band shows a gap before the loop restarts.
      expect(copies).toHaveLength(3);
      for (const w of copies) expect(Math.abs(w - copies[0])).toBeLessThan(1);
      expect(copies[0] * (copies.length - 1)).toBeGreaterThanOrEqual(m.inner);
    }
    await context.close();
  });
}
