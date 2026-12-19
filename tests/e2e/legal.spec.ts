import { expect, test, type Page } from '@playwright/test';

/**
 * The privacy notice is the consent checkbox's target: the one page a careful visitor reads before
 * giving a number. It must look like part of the site, not raw HTML under the nav.
 */
const pages = ['/en/privacy/', '/fr/privacy/', '/rw/privacy/', '/en/terms/', '/fr/terms/'];

/** Longest rendered line, in characters, of each paragraph and heading in the article. */
function longestLines(page: Page) {
  return page.locator('main article').evaluate((article) => {
    const range = document.createRange();
    return Array.from(article.querySelectorAll('h1, h2, p')).map((el) => {
      const perLine = new Map<number, number>();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (let i = 0; i < text.length; i++) {
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect) continue;
          const line = Math.round(rect.top);
          perLine.set(line, (perLine.get(line) ?? 0) + 1);
        }
      }
      // The measure in `ch` of this element's own font.
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;width:1ch';
      el.appendChild(probe);
      const ch = probe.getBoundingClientRect().width;
      probe.remove();
      return {
        tag: el.tagName,
        chars: Math.max(0, ...perLine.values()),
        measure: el.getBoundingClientRect().width / ch,
      };
    });
  });
}

for (const path of pages) {
  test(`${path} clears the nav and keeps its text off the window edges`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const nav = (await page.locator('#site-nav').boundingBox())!;
    const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    expect(title.y).toBeGreaterThanOrEqual(nav.y + nav.height + 24);
    const width = page.viewportSize()!.width;
    const edges = await page
      .locator('main article')
      .evaluate((a) =>
        Array.from(a.querySelectorAll('h1, h2, p')).map((el) => el.getBoundingClientRect()),
      );
    for (const r of edges) {
      expect(r.left).toBeGreaterThanOrEqual(20);
      expect(r.right).toBeLessThanOrEqual(width - 20);
    }
    // The page sits in the rail, so its rules run the full height where the home page shows them.
    const rail = await page.locator('main article').evaluate((a) => ({
      isRail: a.classList.contains('rail'),
      height: a.getBoundingClientRect().height,
    }));
    expect(rail.isRail).toBe(true);
    expect(rail.height).toBeGreaterThanOrEqual(page.viewportSize()!.height);
  });
}

for (const path of ['/en/privacy/', '/fr/privacy/', '/rw/privacy/']) {
  test(`${path} sets body text at a readable measure (80ch at most)`, async ({ page }) => {
    await page.goto(path);
    const lines = await longestLines(page);
    expect(lines.filter((l) => l.tag === 'P').length).toBeGreaterThanOrEqual(5);
    for (const l of lines) {
      expect(l.chars, `${l.tag} characters per line`).toBeLessThanOrEqual(80);
      if (l.tag === 'P') expect(l.measure, 'paragraph width in ch').toBeLessThanOrEqual(80);
    }
  });

  test(`${path} has a clear hierarchy: title, then section headings, then body`, async ({
    page,
  }) => {
    await page.goto(path);
    const size = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const h1 = await size('main article h1');
    const h2 = await size('main article h2');
    const p = await size('main article section p');
    expect(h1).toBeGreaterThan(h2);
    expect(h2).toBeGreaterThan(p);
    expect(p).toBeGreaterThanOrEqual(16);
  });
}

// R79: the removal section names the mailbox Daniel gave, as a link.
for (const [path, heading] of [
  ['/en/privacy/', 'How to be removed'],
  ['/fr/privacy/', 'Comment être retiré'],
  ['/rw/privacy/', 'Uko wakurwa ku rutonde'],
] as const) {
  test(`${path} tells you how to be removed: email hello@lynkinvest.app`, async ({ page }) => {
    await page.goto(path);
    const section = page.locator('main article section').filter({
      has: page.getByRole('heading', { level: 2, name: heading }),
    });
    const mail = section.getByRole('link', { name: 'hello@lynkinvest.app', exact: true });
    await expect(mail).toHaveAttribute('href', 'mailto:hello@lynkinvest.app');
    await expect(section).not.toContainText(/publish|publierons|Tuzatangaza/i);
  });
}
