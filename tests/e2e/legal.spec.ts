import { expect, test, type Page } from '@playwright/test';

/**
 * The privacy notice is the consent checkbox's target: the one page a careful visitor reads before
 * giving a number. It must look like part of the site, not raw HTML under the nav. R84: both it
 * and the terms are finished documents (Daniel: "Treat this as a proper product").
 */
const pages = [
  '/en/privacy/',
  '/fr/privacy/',
  '/rw/privacy/',
  '/en/terms/',
  '/fr/terms/',
  '/rw/terms/',
];

/** Longest rendered line, in characters, of each paragraph and heading in the article. */
function longestLines(page: Page) {
  return page.locator('main article').evaluate((article) => {
    const range = document.createRange();
    return Array.from(article.querySelectorAll('h1, h2, p, li')).map((el) => {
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
        Array.from(a.querySelectorAll('h1, h2, p, li')).map((el) => el.getBoundingClientRect()),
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

for (const path of pages) {
  test(`${path} sets body text at a readable measure (80ch at most)`, async ({ page }) => {
    await page.goto(path);
    const lines = await longestLines(page);
    expect(lines.filter((l) => l.tag === 'P').length).toBeGreaterThanOrEqual(5);
    for (const l of lines) {
      expect(l.chars, `${l.tag} characters per line`).toBeLessThanOrEqual(80);
      if (l.tag !== 'H1' && l.tag !== 'H2') {
        expect(l.measure, `${l.tag} width in ch`).toBeLessThanOrEqual(80);
      }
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

const LEGAL = [
  {
    path: '/en/privacy/',
    title: 'Privacy notice',
    updated: 'Last updated 20 December 2026',
    contents: 'On this page',
    other: ['terms of use', '/en/terms/'],
  },
  {
    path: '/fr/privacy/',
    title: 'Avis de confidentialité',
    updated: 'Dernière mise à jour : 20 décembre 2026',
    contents: 'Sur cette page',
    other: ['conditions d’utilisation', '/fr/terms/'],
  },
  {
    path: '/rw/privacy/',
    title: "Itangazo ry'ibanga ry'amakuru",
    updated: 'Byavuguruwe bwa nyuma: 20 Ukuboza 2026',
    contents: 'Ibiri kuri iyi paji',
    other: ['amabwiriza yo gukoresha', '/rw/terms/'],
  },
  {
    path: '/en/terms/',
    title: 'Terms of use',
    updated: 'Last updated 20 December 2026',
    contents: 'On this page',
    other: ['privacy notice', '/en/privacy/'],
  },
  {
    path: '/fr/terms/',
    title: 'Conditions d’utilisation',
    updated: 'Dernière mise à jour : 20 décembre 2026',
    contents: 'Sur cette page',
    other: ['avis de confidentialité', '/fr/privacy/'],
  },
  {
    path: '/rw/terms/',
    title: 'Amabwiriza yo gukoresha',
    updated: 'Byavuguruwe bwa nyuma: 20 Ukuboza 2026',
    contents: 'Ibiri kuri iyi paji',
    other: ["itangazo ry'ibanga ry'amakuru", '/rw/privacy/'],
  },
] as const;

for (const doc of LEGAL) {
  test.describe(doc.path, () => {
    test('reads as a finished document: no draft, demo or placeholder wording', async ({
      page,
    }) => {
      await page.goto(doc.path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(doc.title);
      await expect(page.locator('main article section h2')).toHaveCount(
        await page.locator('main article section').count(),
      );
      expect(await page.locator('main article section').count()).toBeGreaterThanOrEqual(8);
      await expect(page.locator('main')).not.toContainText(
        /draft|demo|placeholder|lorem|coming before launch|bientôt disponible|brouillon/i,
      );
    });

    test('says when it last changed', async ({ page }) => {
      await page.goto(doc.path);
      const updated = page.locator('main article header p').filter({ has: page.locator('time') });
      await expect(updated).toHaveText(doc.updated);
      await expect(updated.locator('time')).toHaveAttribute('datetime', '2026-12-20');
    });

    test('lists its sections, and each entry leads to its section', async ({ page }) => {
      await page.goto(doc.path);
      const contents = page.getByRole('navigation', { name: doc.contents });
      const links = contents.getByRole('link');
      const sections = page.locator('main article section');
      await expect(links).toHaveCount(await sections.count());
      for (const [i, link] of (await links.all()).entries()) {
        const section = sections.nth(i);
        const id = await section.getAttribute('id');
        await expect(link).toHaveAttribute('href', `#${id}`);
        await expect(link).toHaveText((await section.locator('h2').textContent())!);
      }
      await links.last().click();
      await expect(sections.last().locator('h2')).toBeInViewport();
      // The heading lands clear of the nav, not under it.
      const nav = (await page.locator('#site-nav').boundingBox())!;
      const h2 = (await sections.last().locator('h2').boundingBox())!;
      expect(h2.y).toBeGreaterThanOrEqual(nav.y + nav.height);
    });

    test('links to the other document, and to Lynk by mail and phone', async ({ page }) => {
      await page.goto(doc.path);
      const article = page.locator('main article');
      await expect(article.getByRole('link', { name: doc.other[0], exact: true })).toHaveAttribute(
        'href',
        doc.other[1],
      );
      const mail = article.getByRole('link', { name: 'hello@lynkinvest.app', exact: true });
      await expect(mail.first()).toHaveAttribute('href', 'mailto:hello@lynkinvest.app');
      const tel = article.getByRole('link', { name: '+250 791 949 244', exact: true });
      await expect(tel.first()).toHaveAttribute('href', 'tel:+250791949244');
    });
  });
}

// R79, then R84: the rights section says how to be removed, by the mailbox Daniel gave, as a link,
// under the law that gives the right, with the regulator to complain to.
for (const path of ['/en/privacy/', '/fr/privacy/', '/rw/privacy/']) {
  test(`${path} sets out your rights and how to use them by email`, async ({ page }) => {
    await page.goto(path);
    const rights = page.locator('main article section#rights');
    await expect(rights.locator('li')).toHaveCount(5);
    await expect(rights).toContainText('058/2021');
    await expect(rights).toContainText('NCSA');
    const mail = rights.getByRole('link', { name: 'hello@lynkinvest.app', exact: true });
    await expect(mail).toHaveAttribute('href', 'mailto:hello@lynkinvest.app');
    await expect(page.locator('main article section#who-we-are')).toContainText(
      'Zindiro, Kinyaga, Bumbogo, Gasabo, Kigali, Rwanda',
    );
  });
}

for (const path of ['/en/terms/', '/fr/terms/', '/rw/terms/']) {
  test(`${path} says Lynk is not a bank, gives no advice, and follows Rwandan law`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.locator('main article section#lynk')).toContainText(/bank|banque|banki/i);
    await expect(page.locator('main article section#not-advice p')).toHaveCount(2);
    await expect(page.locator('main article section#law')).toContainText('Rwanda');
  });
}
