import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

// R76: Security gated by the claims (Task 12). R77 (Daniel): "Can security and trust and also
// questions frequently asked, can they both have images? And then also remove how it works."

const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'));
const en = load('en');

const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (!b) throw new Error('not rendered');
  return { top: b.y, bottom: b.y + b.height, left: b.x, right: b.x + b.width, width: b.width };
};

/** The photo has loaded: lazy images are scrolled to first. */
const loaded = async (page: Page, img: Locator) => {
  await img.scrollIntoViewIfNeeded();
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
    .toBe(true);
};

test.describe('How it works is gone (R77)', () => {
  // Its heading and footer link, as they read before the section went.
  const label = { en: 'How it works', fr: 'Comment ça marche', rw: 'Uko bikora' };
  for (const [locale, text] of Object.entries(label)) {
    test(`/${locale}/ has no How it works section, link or copy`, async ({ page }) => {
      await page.goto(`/${locale}/`);
      await expect(page.locator('#how-it-works')).toHaveCount(0);
      await expect(page.locator('a[href*="#how-it-works"]')).toHaveCount(0);
      expect(await page.locator('body').innerText()).not.toContain(text);
    });
  }
});

test.describe('Security', () => {
  test('three cards, the partners one in the future tense (R94)', async ({ page }) => {
    await page.goto('/en/');
    const cards = page.locator('#security article');
    await expect(cards).toHaveCount(3);
    expect((await cards.locator('h3').allInnerTexts()).map((t) => t.trim())).toEqual([
      'Your money, your name',
      'Licensed partners',
      'Locked to you',
    ]);
    // Worded as design, not as a promise already kept.
    await expect(cards.first()).toContainText('Lynk is designed so');
    // Daniel (R94): licensed partners and established players for every service. Before launch,
    // a commitment: "will", like the FAQ's "Who holds my money?".
    await expect(cards.nth(1)).toHaveText(
      /Every Lynk service will be delivered with licensed partners and established players in its field\. They, not Lynk, will hold your money\./,
    );
  });

  test('from 640px the third card takes the whole row, so no gap is left', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const list = await page.locator('#security ul[role=list]').boundingBox();
    const cards = page.locator('#security ul[role=list] > li');
    const first = (await cards.nth(0).boundingBox())!;
    const last = (await cards.nth(2).boundingBox())!;
    expect(first.width).toBeLessThan(list!.width / 2);
    expect(Math.abs(last.width - list!.width)).toBeLessThanOrEqual(1);
  });

  test('no unsigned claim anywhere on the page, and social proof stays hidden', async ({
    page,
  }) => {
    await page.goto('/en/');
    expect(await page.locator('body').innerText()).not.toMatch(
      /licensed by BNR|Data stays in Rwanda/,
    );
    await expect(page.locator('#social-proof')).toHaveCount(0);
  });

  test('a real photo, described and captioned (R77)', async ({ page }) => {
    await page.goto('/en/');
    const fig = page.locator('#security figure');
    await expect(fig).toHaveCount(1);
    const img = fig.locator('img');
    await expect(img).toHaveAttribute('alt', en.security.photo.alt);
    expect(en.security.photo.alt.length).toBeGreaterThan(20);
    await expect(fig.locator('figcaption')).toHaveText(en.security.photo.caption);
    await loaded(page, img);
  });

  test('from 1024px the photo stands beside the heading and cards; on a phone, between them', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const head = page.locator('#security h2');
    const fig = page.locator('#security figure');
    const cards = page.locator('#security ul[role=list]');
    let h = await box(head);
    let f = await box(fig);
    let c = await box(cards);
    expect(f.left).toBeGreaterThanOrEqual(c.right);
    expect(f.left).toBeGreaterThanOrEqual(h.right);
    expect(Math.abs(f.top - h.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(f.bottom - c.bottom)).toBeLessThanOrEqual(2);
    // Tall enough to read as a portrait beside the words.
    expect(f.bottom - f.top).toBeGreaterThanOrEqual(f.width * 0.9);

    await page.setViewportSize({ width: 390, height: 844 });
    h = await box(head);
    f = await box(fig);
    c = await box(cards);
    expect(f.top).toBeGreaterThan(h.bottom);
    expect(c.top).toBeGreaterThan(f.bottom);
    expect(Math.abs(f.width - c.width)).toBeLessThanOrEqual(1);
  });

  test('reads in French and Kinyarwanda', async ({ page }) => {
    await page.goto('/fr/');
    await expect(page.locator('#security article h3').first()).toHaveText(
      'Votre argent, à votre nom',
    );
    await expect(page.locator('#security figcaption')).toHaveText(
      load('fr').security.photo.caption,
    );
    await page.goto('/rw/');
    await expect(page.locator('#security figcaption')).toHaveText(
      load('rw').security.photo.caption,
    );
  });
});

test.describe('FAQ photo (R77)', () => {
  test('a real photo, described and captioned', async ({ page }) => {
    await page.goto('/en/');
    const fig = page.locator('#faq figure');
    await expect(fig).toHaveCount(1);
    const img = fig.locator('img');
    await expect(img).toHaveAttribute('alt', en.faq.photo.alt);
    expect(en.faq.photo.alt.length).toBeGreaterThan(20);
    await expect(fig.locator('figcaption')).toHaveText(en.faq.photo.caption);
    await loaded(page, img);
  });

  test('from 1024px it sits under the heading, left of the questions; on a phone, before them', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    const head = page.locator('#faq h2');
    const fig = page.locator('#faq figure');
    const first = page.locator('#faq details').first();
    let h = await box(head);
    let f = await box(fig);
    let q = await box(first);
    expect(f.top).toBeGreaterThan(h.bottom);
    expect(f.right).toBeLessThanOrEqual(q.left);
    expect(Math.abs(f.left - h.left)).toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 390, height: 844 });
    h = await box(head);
    f = await box(fig);
    q = await box(first);
    expect(f.top).toBeGreaterThan(h.bottom);
    expect(q.top).toBeGreaterThan(f.bottom);
    expect(Math.abs(f.width - q.width)).toBeLessThanOrEqual(1);
  });

  test('reads in French and Kinyarwanda', async ({ page }) => {
    for (const locale of ['fr', 'rw']) {
      await page.goto(`/${locale}/`);
      await expect(page.locator('#faq figcaption')).toHaveText(load(locale).faq.photo.caption);
      await expect(page.locator('#faq figure img')).toHaveAttribute(
        'alt',
        load(locale).faq.photo.alt,
      );
    }
  });
});
