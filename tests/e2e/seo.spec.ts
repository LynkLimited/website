import { expect, test, type Page } from '@playwright/test';
import { routing } from '../../src/i18n/routing';
import { sharePages } from '../../src/lib/seo/pages';

/**
 * What a shared or searched link shows, read from the built pages. Daniel: "implement the SEO
 * portions, so when sharing a link, we see proper images and best description and title on all".
 * The build under test has no folder; its links and cards point at the live site, as they should.
 */
const LIVE = 'https://lynklimited.github.io/website';
const content = (page: Page, selector: string) =>
  page.locator(selector).first().getAttribute('content');

test.describe('every page, shared or searched', () => {
  test.skip(({ isMobile }) => isMobile, 'head tags are the same on every screen');

  for (const locale of routing.locales) {
    for (const p of sharePages(locale)) {
      test(`${p.path} has its title, description, card and canonical address`, async ({
        page,
        request,
      }) => {
        await page.goto(p.path, { waitUntil: 'domcontentloaded' });
        await expect(page).toHaveTitle(p.title);
        expect(await content(page, 'meta[name="description"]')).toBe(p.description);

        expect(await content(page, 'meta[property="og:title"]')).toBe(p.title);
        expect(await content(page, 'meta[property="og:description"]')).toBe(p.description);
        expect(await content(page, 'meta[property="og:type"]')).toBe(p.type);
        expect(await content(page, 'meta[property="og:url"]')).toBe(`${LIVE}${p.path}`);
        expect(await content(page, 'meta[property="og:site_name"]')).toBe('Lynk');

        const image = `${LIVE}/${p.image.file}`;
        expect(await content(page, 'meta[property="og:image"]')).toBe(image);
        expect(await content(page, 'meta[property="og:image:width"]')).toBe('1200');
        expect(await content(page, 'meta[property="og:image:height"]')).toBe('630');
        expect(await content(page, 'meta[name="twitter:card"]')).toBe('summary_large_image');
        expect(await content(page, 'meta[name="twitter:image"]')).toBe(image);

        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          `${LIVE}${p.path}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);

        // The card itself is served, as an image.
        const card = await request.get(`/${p.image.file}`);
        expect(card.status()).toBe(200);
        expect(card.headers()['content-type']).toBe('image/jpeg');
      });
    }
  }

  test('the bare address, the one shared most, shows the English home card', async ({
    request,
  }) => {
    const home = sharePages('en')[0];
    const html = await (await request.get('/')).text();
    expect(html).toContain(`<title>${home.title}</title>`);
    expect(html).toContain(`<meta property="og:image" content="${LIVE}/${home.image.file}"/>`);
    expect(html).toContain(`<link rel="canonical" href="${LIVE}/en/"/>`);
  });

  test('sitemap.xml lists all thirty pages; robots.txt points at it', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(30);
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain(`Sitemap: ${LIVE}/sitemap.xml`);
  });
});
