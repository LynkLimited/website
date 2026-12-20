import { expect, test, type Page } from '@playwright/test';
import { blog, POSTS } from '../../src/content/pages/blog';
import { textContrasts } from './helpers/contrast';

/**
 * Blog, press and press kit (R96). Daniel: "Add a blog page, add a press kit page... add a press
 * release page. So the press release rather is the one that you mock and leave it to dead links,
 * but press kit would be like our assets... showing like our logo and all of that, explaining that
 * it's a smile". And: "really don't add, oh this is a demo".
 */

const PAGES = {
  blog: { en: 'Blog', fr: 'Blog', rw: 'Inyandiko' },
  press: { en: 'Press', fr: 'Presse', rw: 'Itangazamakuru' },
  'press-kit': { en: 'Press kit', fr: 'Kit presse', rw: "Ibikoresho by'itangazamakuru" },
} as const;

const newestFirst = async (page: Page, sel: string) => {
  const dates = await page
    .locator(sel)
    .evaluateAll((els) => els.map((e) => e.getAttribute('datetime')!));
  expect(dates.length).toBeGreaterThan(1);
  expect([...dates].sort().reverse()).toEqual(dates);
  for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
};

for (const [slug, titles] of Object.entries(PAGES)) {
  for (const [locale, title] of Object.entries(titles)) {
    test(`/${locale}/${slug}/ is a finished page in its own language`, async ({ page }) => {
      const res = await page.goto(`/${locale}/${slug}/`);
      expect(res!.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('main h1')).toHaveText(title);
      await expect(page.locator('#site-footer')).toBeVisible();
      // Daniel: "really don't add, oh this is a demo".
      expect(await page.locator('main').innerText()).not.toMatch(
        /\b(demo|placeholder|lorem|ipsum|mock|sample|TODO)\b/i,
      );
      // Nothing wider than the screen, and every word readable.
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      const low = (await textContrasts(page.locator('main'))).filter((c) => c.ratio < 4.5);
      expect(low).toEqual([]);
      // The language switch keeps you on this page.
      await expect(page.locator(`#site-nav a[hreflang="fr"]`).first()).toHaveAttribute(
        'href',
        `/fr/${slug}/`,
      );
    });
  }
}

test('the footer links all three, from the home page and the legal pages', async ({ page }) => {
  for (const from of ['/en/', '/en/privacy/']) {
    await page.goto(from);
    const company = page.locator('#site-footer ul[aria-labelledby="footer-company"]');
    await expect(company.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
      'href',
      '/en/blog/',
    );
    await expect(company.getByRole('link', { name: 'Press', exact: true })).toHaveAttribute(
      'href',
      '/en/press/',
    );
    await expect(company.getByRole('link', { name: 'Press kit', exact: true })).toHaveAttribute(
      'href',
      '/en/press-kit/',
    );
  }
  await page.locator('#site-footer').getByRole('link', { name: 'Press kit', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/press-kit\/$/);
});

test.describe('blog', () => {
  test('a featured post, then the rest, newest first, each with a photo, topic and date', async ({
    page,
  }) => {
    await page.goto('/en/blog/');
    const posts = page.locator('[data-post]');
    await expect(posts).toHaveCount(4);
    await expect(posts.first()).toHaveAttribute('data-featured', '');
    await expect(posts.first().locator('h2')).toHaveText(
      'What is an ikimina, and why put it on your phone?',
    );
    for (const p of await posts.all()) {
      await expect(p.locator('h2 a')).toHaveCount(1);
      await expect(p.locator('[data-post-topic]')).not.toBeEmpty();
      await expect(p.locator('img')).toHaveCount(1);
      await expect(p.locator('time[datetime]')).toHaveCount(1);
    }
    await newestFirst(page, '[data-post] time');
  });

  test('from 1024px the featured post is the big one', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/blog/');
    const posts = page.locator('[data-post]');
    const big = (await posts.first().boundingBox())!;
    const small = (await posts.nth(1).boundingBox())!;
    expect(big.width).toBeGreaterThan(small.width * 1.8);
  });
});

test.describe('press', () => {
  test('releases newest first, each a dated headline', async ({ page }) => {
    await page.goto('/en/press/');
    const releases = page.locator('[data-release]');
    await expect(releases).toHaveCount(3);
    await expect(releases.first().locator('h2')).toHaveText('Lynk opens its waitlist in Rwanda');
    for (const r of await releases.all()) {
      await expect(r.locator('h2 a')).toHaveCount(1);
      await expect(r.locator('time[datetime]')).toHaveCount(1);
      await expect(r.locator('p')).not.toHaveCount(0);
    }
    await newestFirst(page, '[data-release] time');
  });

  test('a press contact, and the way to the press kit', async ({ page }) => {
    await page.goto('/en/press/');
    const contact = page.locator('[data-press-contact]');
    await expect(contact.locator('a[href="mailto:hello@lynkinvest.app"]')).toHaveCount(1);
    await expect(contact.locator('a[href="tel:+250791949244"]')).toHaveCount(1);
    await expect(page.locator('main a[href="/en/press-kit/"]')).not.toHaveCount(0);
  });
});

test.describe('press kit', () => {
  test('who Lynk is, in a paragraph a journalist can lift', async ({ page }) => {
    await page.goto('/en/press-kit/');
    const about = page.locator('[data-boilerplate]');
    await expect(about).toContainText('Lynk is one app');
    await expect(about).toContainText('Lynk Ltd, registered in Rwanda');
  });

  test('the logo on light and on dark, and the mark tilted into a smile', async ({ page }) => {
    await page.goto('/en/press-kit/');
    await expect(page.locator('[data-logo-tile]')).toHaveCount(3);
    for (const tone of ['light', 'dark']) {
      await expect(
        page.locator(`[data-logo-tile="${tone}"] [role="img"][aria-label="Lynk"]`),
      ).toHaveCount(1);
    }
    const smile = page.locator('[data-logo-tile="smile"] svg');
    expect(await smile.evaluate((el) => getComputedStyle(el).rotate)).toBe('-45deg');
    await expect(page.locator('main')).toContainText('it smiles back');
  });

  test('every logo file downloads, as the file it says it is', async ({ page }) => {
    await page.goto('/en/press-kit/');
    const links = page.locator('main a[download]');
    await expect(links).toHaveCount(5);
    for (const a of await links.all()) {
      const href = (await a.getAttribute('href'))!;
      expect(href).toMatch(/^\/press\/lynk-[a-z-]+\.(png|svg)$/);
      const res = await page.request.get(href);
      expect(res.status(), href).toBe(200);
      const type = res.headers()['content-type'];
      expect(type).toContain(href.endsWith('.png') ? 'image/png' : 'image/svg+xml');
      expect((await res.body()).length).toBeGreaterThan(300);
      // The format the row states is the file's.
      await expect(a).toContainText(href.endsWith('.png') ? 'PNG' : 'SVG');
    }
  });

  test('each colour shows the HEX it is painted in', async ({ page }) => {
    await page.goto('/en/press-kit/');
    const swatches = page.locator('[data-swatch]');
    await expect(swatches).toHaveCount(5);
    for (const s of await swatches.all()) {
      const painted = await s.locator('[data-chip]').evaluate((el) => {
        const [r, g, b] = getComputedStyle(el).backgroundColor.match(/\d+/g)!.map(Number);
        return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
      });
      await expect(s.locator('[data-hex]')).toHaveText(painted);
    }
  });

  test('a press contact and the way to the news', async ({ page }) => {
    await page.goto('/en/press-kit/');
    const contact = page.locator('[data-press-contact]');
    await expect(contact.locator('a[href="mailto:hello@lynkinvest.app"]')).toHaveCount(1);
    await expect(contact.locator('a[href="/en/press/"]')).toHaveCount(1);
  });
});

/** The four posts, written (R97). Daniel: "yes, write the four blog posts". */
const LOCALES = ['en', 'fr', 'rw'] as const;

for (const post of POSTS) {
  for (const locale of LOCALES) {
    test(`/${locale}/blog/${post.id}/ is a finished post in its own language`, async ({ page }) => {
      const res = await page.goto(`/${locale}/blog/${post.id}/`);
      expect(res!.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('main h1')).toHaveText(blog[locale].posts[post.id].title);
      await expect(page.locator('#site-footer')).toBeVisible();
      expect(await page.locator('main').innerText()).not.toMatch(
        /\b(demo|placeholder|lorem|ipsum|mock|sample|TODO)\b|\{\w+\}/i,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      const low = (await textContrasts(page.locator('main'))).filter((c) => c.ratio < 4.5);
      expect(low).toEqual([]);
      await expect(page.locator(`#site-nav a[hreflang="fr"]`).first()).toHaveAttribute(
        'href',
        `/fr/blog/${post.id}/`,
      );
    });
  }
}

test.describe('a blog post', () => {
  test('the blog index leads to each post', async ({ page }) => {
    await page.goto('/en/blog/');
    const hrefs = await page
      .locator('[data-post] h2 a')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(POSTS.map((p) => `/en/blog/${p.id}/`));
    await page.locator('[data-post] h2 a').first().click();
    await expect(page).toHaveURL(/\/en\/blog\/ikimina\/$/);
    await expect(page.locator('main h1')).toHaveText(blog.en.posts.ikimina.title);
  });

  test('topic, date, reading time and photo, then the way back and three more posts', async ({
    page,
  }) => {
    await page.goto('/en/blog/shares-bonds/');
    const article = page.locator('main article');
    const meta = article.locator('[data-post-meta]');
    await expect(meta).toContainText('Investing');
    await expect(meta.locator('time')).toHaveAttribute('datetime', '2026-12-15');
    await expect(meta).toContainText(/\d+ min read/);
    await expect(article.locator('[data-post-hero] img')).toHaveCount(1);
    expect(await article.locator('[data-post-body] h2').count()).toBeGreaterThanOrEqual(2);
    await expect(page.locator('main a[href="/en/blog/"]').first()).toHaveText(/All posts/);
    // Under the "More from the blog" heading, each title is a level below it.
    const more = page.locator('[data-more] [data-post] h3 a');
    await expect(more).toHaveCount(3);
    const hrefs = await more.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(
      POSTS.filter((p) => p.id !== 'shares-bonds').map((p) => `/en/blog/${p.id}/`),
    );
  });

  test('the investing post carries the risk line and the broker sentence', async ({ page }) => {
    await page.goto('/en/blog/shares-bonds/');
    const body = page.locator('[data-post-body]');
    await expect(body).toContainText(
      'Investing involves risk. The value of investments can go down as well as up.',
    );
    await expect(body).toContainText(
      'Investing will be offered through a licensed broker partner, subject to regulatory approval.',
    );
  });

  test('amounts are written the way the page language writes francs', async ({ page }) => {
    await page.goto('/en/blog/weekly-saving/');
    await expect(page.locator('[data-post-body]')).toContainText('RWF 2,000 a week');
    await page.goto('/fr/blog/weekly-saving/');
    expect(await page.locator('[data-post-body]').innerText()).toMatch(/2\s000\sRWF/);
    await page.goto('/rw/blog/weekly-saving/');
    await expect(page.locator('[data-post-body]')).toContainText('RWF 2.000');
  });
});
