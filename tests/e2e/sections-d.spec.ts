import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { site } from '../../src/content/site';
import { textContrasts } from './helpers/contrast';

const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'));
const en = load('en');
const catalogues: Record<string, typeof en> = { en, rw: load('rw'), fr: load('fr') };

const footer = (page: Page) => page.locator('footer#site-footer');
const heroPhone = (page: Page) => page.locator('#waitlist-hero input[data-field=phone]');

test.describe('the final CTA is gone (R52)', () => {
  for (const locale of ['en', 'rw', 'fr']) {
    test(`/${locale}/ has one waitlist form, the hero's, and no #join`, async ({ page }) => {
      await page.goto(`/${locale}/`);
      await expect(page.locator('#join')).toHaveCount(0);
      await expect(page.locator('#waitlist-final')).toHaveCount(0);
      await expect(page.locator('form')).toHaveCount(1);
      await expect(page.locator('form#waitlist-hero')).toHaveCount(1);
      await expect(page.locator('input[data-field=phone]')).toHaveCount(1);
      await expect(footer(page).locator('form, input, button')).toHaveCount(0);
    });
  }
});

test.describe('FAQ', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/');
  });

  test('seven questions as native details, in the plan order', async ({ page }) => {
    const items = page.locator('#faq details');
    await expect(items).toHaveCount(7);
    await expect(page.locator('#faq summary')).toHaveText(
      en.faq.items.map((i: { q: string }) => i.q),
    );
    await expect(page.locator('#faq h2')).toHaveText(en.faq.heading);
  });

  test('a question opens and closes again', async ({ page }) => {
    const first = page.locator('#faq details').first();
    const summary = first.locator('summary');
    await summary.click();
    await expect.poll(() => first.evaluate((d: HTMLDetailsElement) => d.open)).toBe(true);
    await expect(first.locator('[data-faq-answer]')).toBeVisible();
    await summary.click();
    await expect.poll(() => first.evaluate((d: HTMLDetailsElement) => d.open)).toBe(false);
  });

  test('uses the fixed answers', async ({ page }) => {
    const answers = page.locator('#faq [data-faq-answer]');
    const who = page.locator('#faq details', { hasText: 'Who holds my money?' });
    await expect(who.locator('[data-faq-answer]')).toHaveText(
      "At launch, licensed partners will hold your money, never Lynk. We'll name them here once agreements are signed.",
    );
    const texts = await answers.allTextContents();
    expect(texts.filter((t) => t.trim() === "We'll share this before launch.")).toHaveLength(3);
  });

  test('the question boxes stand out from the page, and every word on them reads at 4.5:1 (R86)', async ({
    page,
  }) => {
    // Daniel: "the background color is a bit too light... find something darker... But keep the
    // whole contrast ratio."
    const lum = (rgb: string) => {
      const [r, g, b] = rgb
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map((v) => {
          const c = Number(v) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: string, b: string) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const box = await page
      .locator('#faq details')
      .first()
      .evaluate((d) => getComputedStyle(d).backgroundColor);
    const pageBg = await page.locator('#faq').evaluate((s) => getComputedStyle(s).backgroundColor);
    expect(ratio(box, pageBg)).toBeGreaterThanOrEqual(1.08);
    for (const d of await page.locator('#faq details').all()) {
      await d.evaluate((el: HTMLDetailsElement) => (el.open = true));
    }
    const results = await textContrasts(page.locator('#faq details').locator('..'));
    expect(results.length).toBeGreaterThanOrEqual(14);
    for (const r of results)
      expect(r.ratio, `${r.text} (${r.fg} on ${r.bg})`).toBeGreaterThanOrEqual(4.5);
    // The plus is a control's only icon: 3:1 at least.
    const plus = await page
      .locator('#faq summary svg')
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    expect(ratio(plus, box)).toBeGreaterThanOrEqual(3);
  });

  test('every question is a 44px target with a visible focus ring', async ({ page }) => {
    for (const summary of await page.locator('#faq summary').all()) {
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    const first = page.locator('#faq summary').first();
    await first.focus();
    await page.keyboard.press('Enter');
    await expect
      .poll(() =>
        page
          .locator('#faq details')
          .first()
          .evaluate((d: HTMLDetailsElement) => d.open),
      )
      .toBe(true);
    await expect(first).toHaveCSS('outline-style', 'solid');
  });

  test('opening animates its height, except under reduced motion', async ({ browser }) => {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      const context = await browser.newContext({ reducedMotion });
      const page = await context.newPage();
      await page.goto('http://localhost:4173/en/');
      const size = await page
        .locator('#faq details')
        .first()
        .evaluate((d) => getComputedStyle(d).getPropertyValue('interpolate-size'));
      expect(size).toBe(reducedMotion === 'reduce' ? 'numeric-only' : 'allow-keywords');
      await context.close();
    }
  });
});

test.describe('footer', () => {
  test('is a dark green-950 footer with the disclaimer and the company line (R90)', async ({
    page,
  }) => {
    await page.goto('/en/');
    await expect(footer(page)).toHaveCSS('background-color', 'rgb(9, 37, 26)');
    await expect(footer(page)).toContainText(
      'Lynk is a technology company, not a bank. Investing will be offered through a licensed broker partner, subject to regulatory approval.',
    );
    await expect(footer(page)).not.toContainText(/financial advice|value of shares/);
    await expect(footer(page)).not.toContainText(/provided by licensed partners/i);
    await expect(footer(page)).not.toContainText('Indian Type Foundry');
    await expect(footer(page)).not.toContainText('Typeface');
    const year = new Date().getFullYear();
    await expect(footer(page)).toContainText(`© ${year} Lynk Ltd, registered in Rwanda.`);
    await expect(footer(page)).not.toContainText(/TIN|156077063/);
    await expect(footer(page)).not.toContainText('All rights reserved');
  });

  test('shows on the legal pages too, linking back to the home sections', async ({ page }) => {
    await page.goto('/fr/privacy/');
    await expect(footer(page)).toBeVisible();
    await expect(footer(page).getByRole('link', { name: catalogues.fr.nav.save })).toHaveAttribute(
      'href',
      '/fr/#save',
    );
    // The language links keep the page.
    await expect(footer(page).getByRole('link', { name: 'English' })).toHaveAttribute(
      'href',
      '/en/privacy/',
    );
  });

  test('every link goes where it should', async ({ page, request }) => {
    await page.goto('/en/');
    const links = await footer(page)
      .getByRole('link')
      .evaluateAll((as) =>
        as.map((a) => ({
          href: a.getAttribute('href')!,
          name: (a.getAttribute('aria-label') ?? a.textContent ?? '').trim(),
        })),
      );
    const hrefs = links.map((l) => l.href);
    // Section anchors: each one is a real section of the page (six since How it works went, R77).
    const anchors = hrefs.filter((h) => h.startsWith('/en/#') && h !== '/en/#waitlist-hero');
    expect(anchors).toHaveLength(6);
    for (const href of anchors) {
      await expect(page.locator(`section${href.slice(4)}`)).toHaveCount(1);
    }
    // Join leads to the hero form.
    expect(hrefs).toContain('/en/#waitlist-hero');
    // Mail goes to the fixed addresses in site.ts.
    expect(hrefs.filter((h) => h.startsWith('mailto:')).sort()).toEqual(
      [`mailto:${site.contactEmail}`, `mailto:${site.careersEmail}`].sort(),
    );
    // The phone number calls Daniel's line (R78).
    expect(hrefs.filter((h) => h.startsWith('tel:'))).toEqual(['tel:+250791949244']);
    // Legal pages, the blog, press and press kit exist (R96).
    for (const path of [
      '/en/privacy/',
      '/en/terms/',
      '/en/blog/',
      '/en/press/',
      '/en/press-kit/',
    ]) {
      expect(hrefs).toContain(path);
      expect((await request.get(path)).status()).toBe(200);
    }
    // Social profiles come from site.ts.
    for (const [name, href] of [
      ['Instagram', site.social.instagram],
      ['X', site.social.x],
      ['LinkedIn', site.social.linkedin],
      ['TikTok', site.social.tiktok],
    ]) {
      expect(links).toContainEqual({ name, href });
    }
    // The app links are "#" for now (Daniel), and named for their store.
    expect(links).toContainEqual({ name: 'Get Lynk on the App Store', href: '#' });
    expect(links).toContainEqual({ name: 'Get Lynk on Google Play', href: '#' });
    // Languages.
    for (const l of ['/en/', '/rw/', '/fr/']) expect(hrefs).toContain(l);
    // Nothing else: product, company (join, careers, blog, press, kit), contact, legal, social,
    // app, languages.
    expect(links).toHaveLength(6 + 5 + 2 + 2 + 4 + 2 + 3);
  });

  test('the app links are named in every language', async ({ page }) => {
    for (const locale of ['rw', 'fr']) {
      await page.goto(`/${locale}/`);
      for (const key of ['appStore', 'playStore']) {
        await expect(
          footer(page).getByRole('link', { name: catalogues[locale].footer[key], exact: true }),
        ).toHaveAttribute('href', '#');
      }
    }
  });

  test('Join focuses the hero phone field', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('#waitlist-hero[data-ready]').waitFor({ state: 'attached' });
    const join = footer(page).getByRole('link', { name: en.nav.join });
    await join.scrollIntoViewIfNeeded();
    await join.click();
    await expect(heroPhone(page)).toBeFocused();
    await expect
      .poll(() => heroPhone(page).evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(page.viewportSize()!.height);
  });

  test('a modified click on Join is left to the browser', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto('/en/');
    await page.locator('#waitlist-hero[data-ready]').waitFor({ state: 'attached' });
    const join = footer(page).getByRole('link', { name: en.nav.join });
    await join.scrollIntoViewIfNeeded();
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      join.click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await tab.waitForLoadState();
    expect(tab.url()).toMatch(/\/en\/#waitlist-hero$/);
    await expect(heroPhone(page)).not.toBeFocused();
  });

  test('clears the current nav link once the footer is in view', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
    const nav = page.locator('#site-nav');
    await page.evaluate(() =>
      document.getElementById('security')!.scrollIntoView({ behavior: 'instant' }),
    );
    await expect(nav.getByRole('link', { name: 'Security' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    // Straight from Security to the footer, without passing the FAQ.
    await page.evaluate(() =>
      document.getElementById('site-footer')!.scrollIntoView({ behavior: 'instant' }),
    );
    // Section links only: the language menu keeps marking the page's own language.
    await expect(nav.locator('a[href*="#"][aria-current]')).toHaveCount(0);
  });

  test('focus rings: light on the dark footer, green-700 inside the white app pill', async ({
    page,
  }) => {
    await page.goto('/en/');
    const ring = (name: string) =>
      footer(page)
        .getByRole('link', { name, exact: true })
        .evaluate((el) => {
          const s = getComputedStyle(el);
          return { style: s.outlineStyle, color: s.outlineColor };
        });
    await footer(page).getByRole('link', { name: 'Privacy', exact: true }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    // green-300, 10:1 on green-950.
    expect(await ring('Privacy')).toEqual({ style: 'solid', color: 'rgb(124, 222, 183)' });
    await footer(page).getByRole('link', { name: 'Get Lynk on the App Store' }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    // green-700, 5.2:1 on white.
    expect(await ring('Get Lynk on the App Store')).toEqual({
      style: 'solid',
      color: 'rgb(12, 125, 80)',
    });
  });

  test('every link is a 44px target', async ({ page }) => {
    await page.goto('/en/');
    for (const link of await footer(page).getByRole('link').all()) {
      const box = (await link.boundingBox())!;
      expect(box.height, await link.innerText()).toBeGreaterThanOrEqual(44);
      expect(box.width, await link.innerText()).toBeGreaterThanOrEqual(44);
    }
  });

  test('all footer text is at least 4.5:1 on green-950', async ({ page }) => {
    for (const locale of ['en', 'fr']) {
      await page.goto(`/${locale}/`);
      const results = await textContrasts(footer(page));
      expect(results.length).toBeGreaterThan(20);
      for (const r of results)
        expect(r.ratio, `${r.text} (${r.fg} on ${r.bg})`).toBeGreaterThanOrEqual(4.5);
    }
  });

  for (const width of [320, 390, 1440]) {
    test(`socials and languages each sit in one row at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('http://localhost:4173/en/');
      // At 320px three flags and names wrap, by design; the four icons never do.
      const rows = width < 360 ? ['footer-follow'] : ['footer-follow', 'footer-language'];
      for (const id of rows) {
        const tops = await footer(page)
          .locator(`ul[aria-labelledby="${id}"] a`)
          .evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));
        expect(tops.length, id).toBeGreaterThanOrEqual(3);
        expect(new Set(tops).size, id).toBe(1);
      }
      // Each social icon keeps a 44px target.
      for (const a of await footer(page).locator('ul[aria-labelledby="footer-follow"] a').all()) {
        const box = (await a.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      await context.close();
    });
  }

  test('stacks into two columns at 390px', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    const lefts = await footer(page)
      .locator('h2')
      .evaluateAll((hs) => hs.map((h) => Math.round(h.getBoundingClientRect().left)));
    expect(lefts).toHaveLength(7);
    expect(new Set(lefts).size).toBe(2);
    await context.close();
  });

  // Contact (R78): the email and phone each on one line, the address on Daniel's two.
  for (const [width, span] of [
    [320, 'full'],
    [390, 'full'],
    [800, 'two of three'],
    [1440, 'one of four'],
  ] as const) {
    test(`Contact reads cleanly at ${width}px (${span})`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('http://localhost:4173/en/');
      const contact = footer(page).locator('address');
      for (const name of ['hello@lynkinvest.app', '+250 791 949 244']) {
        const box = (await contact.getByRole('link', { name, exact: true }).boundingBox())!;
        expect(box.height, name).toBe(44);
      }
      const lines = await contact.evaluate((el) => {
        const li = el.querySelector('li:last-child')!;
        return (
          Math.round(
            (li.getBoundingClientRect().height / parseFloat(getComputedStyle(li).lineHeight)) * 10,
          ) / 10
        );
      });
      // Two lines of text, plus the half-row of space above them.
      expect(lines).toBeGreaterThanOrEqual(2);
      expect(lines).toBeLessThan(3);
      // Where the column sits: full width on phones, below Follow; first of row two on desktop.
      const box = async (id: string) => (await footer(page).locator(`h2#${id}`).boundingBox())!;
      const [k, f, p] = [
        await box('footer-contact'),
        await box('footer-follow'),
        await box('footer-product'),
      ];
      const rail = (await footer(page).locator('.rail nav').boundingBox())!;
      const colW = await footer(page)
        .locator('address')
        .evaluate((el) => el.getBoundingClientRect().width);
      if (width < 768) {
        expect(k.y).toBeGreaterThan(f.y);
        expect(Math.round(k.x)).toBe(Math.round(rail.x));
        expect(Math.round(colW)).toBe(Math.round(rail.width));
      } else if (width < 1024) {
        expect(Math.abs(k.y - f.y)).toBeLessThan(2);
        expect(k.x).toBeGreaterThan(f.x);
      } else {
        expect(k.y).toBeGreaterThan(f.y);
        expect(Math.round(k.x)).toBe(Math.round(p.x));
      }
      await context.close();
    });
  }
});

test.describe('the giant wordmark', () => {
  const giantState = (page: Page) =>
    page.evaluate(() => {
      const part = (name: string) =>
        document.querySelector(`[data-giant-wordmark] [data-logo-part="${name}"]`)!;
      const scale = (el: Element) => {
        const v = getComputedStyle(el).scale;
        return v === 'none' ? 1 : parseFloat(v);
      };
      const stroke = getComputedStyle(part('stroke'));
      // Computed as "calc(1.002px)" while a var() feeds it: read the number, clamp to 0..1.
      const offset = Number(stroke.strokeDashoffset.match(/-?[\d.]+/)![0]);
      const drawn =
        stroke.strokeDasharray === 'none'
          ? 1
          : Math.round(Math.min(1, Math.max(0, 1 - offset)) * 100) / 100;
      return { drawn, head: scale(part('head')), node: scale(part('node')) };
    });

  /**
   * Scrolls to a point in the wordmark's run (R82): 0 as its top edge enters the window, 1 at the
   * very end of the page. The same run GiantWordmarkMotion.tsx reads.
   */
  const scrollToRun = (page: Page, f: number) =>
    page.evaluate((f) => {
      const giant = document.querySelector('[data-giant-wordmark]')!;
      const start = giant.getBoundingClientRect().top + window.scrollY - window.innerHeight;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: start + f * (end - start), behavior: 'instant' });
    }, f);
  const drawn = async (page: Page) => (await giantState(page)).drawn;

  test('follows the scroll (R82): dot, line, dot on the way down, and back on the way up', async ({
    page,
  }) => {
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
    expect(await giantState(page)).toEqual({ drawn: 0, head: 0, node: 0 });
    // Halfway down the run: the first dot is in, the line part drawn, the last dot not yet.
    await scrollToRun(page, 0.5);
    await expect.poll(() => drawn(page)).toBeGreaterThan(0.3);
    await expect.poll(() => drawn(page)).toBeLessThan(0.7);
    expect(await giantState(page)).toMatchObject({ head: 1, node: 0 });
    // At the end of the page, all of it.
    await scrollToRun(page, 1);
    await expect.poll(() => giantState(page)).toEqual({ drawn: 1, head: 1, node: 1 });
    // Back up: it undraws (Daniel: "if you scroll back, it should also animate backwards").
    await scrollToRun(page, 0.5);
    await expect.poll(async () => (await giantState(page)).node).toBe(0);
    await expect.poll(() => drawn(page)).toBeLessThan(0.7);
    await scrollToRun(page, -0.5);
    await expect.poll(() => giantState(page)).toEqual({ drawn: 0, head: 0, node: 0 });
  });

  test('eases after the scroll rather than jumping with it (R82: no jerkiness)', async ({
    page,
  }) => {
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
    await scrollToRun(page, 1);
    // Two frames after a jump to the end, it is still on its way.
    const early = await page.evaluate(
      () =>
        new Promise<string>((done) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              done(
                getComputedStyle(
                  document.querySelector('[data-giant-wordmark] [data-logo-part="node"]')!,
                ).scale,
              ),
            ),
          ),
        ),
    );
    expect(early === 'none' ? 1 : parseFloat(early)).toBeLessThan(1);
    await expect.poll(() => giantState(page)).toEqual({ drawn: 1, head: 1, node: 1 });
  });

  test('its line is born thin, so no dot pops in as it starts (Daniel)', async ({ page }) => {
    await page.goto('/en/');
    await page.waitForLoadState('networkidle');
    const width = () =>
      page.evaluate(() =>
        parseFloat(
          getComputedStyle(
            document.querySelector('[data-giant-wordmark] [data-logo-part="stroke"]')!,
          ).strokeWidth,
        ),
      );
    // Just after the line starts, it is a hairline; by the middle, full weight.
    await scrollToRun(page, 0.2);
    await expect.poll(() => drawn(page)).toBeGreaterThan(0);
    expect(await width()).toBeLessThan(2.5);
    await scrollToRun(page, 0.5);
    await expect.poll(width).toBeCloseTo(7.5, 1);
  });

  test('is whole, and still, under reduced motion', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('http://localhost:4173/en/');
    expect(await giantState(page)).toEqual({ drawn: 1, head: 1, node: 1 });
    await context.close();
  });

  for (const width of [390, 1440]) {
    test(`shows the whole mark, never clipped by its fade, at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('http://localhost:4173/en/');
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(() => {
        const lockup = document.querySelector('.giant-wordmark-lockup')!;
        const box = lockup.getBoundingClientRect();
        const parts = Array.from(lockup.querySelectorAll('svg circle, svg path, span')).map((el) =>
          el.getBoundingClientRect(),
        );
        // The "y" hangs below its line box: measure its ink from the baseline (R65, Daniel).
        const word = lockup.querySelector('span')!;
        const probe = document.createElement('span');
        probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        word.appendChild(probe);
        const baseline = probe.getBoundingClientRect().top;
        probe.remove();
        const ctx = document.createElement('canvas').getContext('2d')!;
        const style = getComputedStyle(word);
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const ink = baseline + ctx.measureText('y').actualBoundingBoxDescent;
        return {
          top: Math.min(...parts.map((r) => r.top)) - box.top,
          bottom: box.bottom - Math.max(ink, ...parts.map((r) => r.bottom)),
        };
      });
      // The mask covers the lockup's box: every part of the mark must sit inside it.
      expect(m.top).toBeGreaterThanOrEqual(0);
      expect(m.bottom).toBeGreaterThanOrEqual(0);
      await context.close();
    });
  }

  test('is hidden from assistive tech', async ({ page }) => {
    await page.goto('/en/');
    const giant = footer(page).locator('[data-giant-wordmark]');
    await expect(giant).toHaveAttribute('aria-hidden', 'true');
    await expect(giant).toBeVisible();
    expect(await giant.locator('a, button, [tabindex]').count()).toBe(0);
  });

  for (const width of [320, 390, 1440, 2560]) {
    test(`spans the rail without any horizontal scroll at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('http://localhost:4173/en/');
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() =>
        document.getElementById('site-footer')!.scrollIntoView({ behavior: 'instant' }),
      );
      const m = await page.evaluate(() => {
        const rail = document.querySelector('#site-footer .rail')!;
        const s = getComputedStyle(rail);
        const r = rail.getBoundingClientRect();
        const left = r.left + parseFloat(s.paddingLeft);
        const right = r.right - parseFloat(s.paddingRight);
        const lockup = document.querySelector('[data-giant-wordmark] > *')!.getBoundingClientRect();
        return {
          scroll: document.documentElement.scrollWidth,
          inner: window.innerWidth,
          left,
          right,
          lockupLeft: lockup.left,
          lockupRight: lockup.right,
          lockupHeight: lockup.height,
        };
      });
      expect(m.scroll).toBeLessThanOrEqual(m.inner);
      expect(m.lockupLeft).toBeGreaterThanOrEqual(m.left - 1);
      expect(m.lockupRight).toBeLessThanOrEqual(m.right + 1);
      // Very big: it fills the rail, so it grows with the window up to the 1200px rail.
      expect(m.lockupRight - m.lockupLeft).toBeGreaterThanOrEqual((m.right - m.left) * 0.95);
      expect(m.lockupHeight).toBeGreaterThan((m.right - m.left) * 0.2);
      await context.close();
    });
  }
});
