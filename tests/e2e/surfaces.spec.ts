import { expect, test, type Page } from '@playwright/test';

/**
 * Daniel: "Everything being white is a bit weird, so vary it. Add subtle gray, add dark shade."
 * Each band of the page, top to bottom (main's children, then the footer), as painted.
 */
const bands = (page: Page) =>
  page.evaluate(() => {
    const els = [
      ...Array.from(document.querySelectorAll('main > *')),
      document.getElementById('site-footer')!,
    ].filter((el) => (el as HTMLElement).offsetHeight > 0);
    return els.map((el) => ({
      id: el.id || el.className.toString().split(' ')[0],
      bg: getComputedStyle(el).backgroundColor,
    }));
  });

const tokens = (page: Page, names: string[]) =>
  page.evaluate((names) => {
    const out: Record<string, string> = {};
    for (const n of names) {
      const probe = document.createElement('i');
      probe.style.backgroundColor = `hsl(var(${n}))`;
      document.body.append(probe);
      out[n] = getComputedStyle(probe).backgroundColor;
      probe.remove();
    }
    return out;
  }, names);

test('neighbouring bands never share a surface', async ({ page }) => {
  await page.goto('/en/');
  const list = await bands(page);
  expect(list.length).toBeGreaterThan(8);
  for (let i = 1; i < list.length; i++) {
    expect(list[i].bg, `${list[i - 1].id} → ${list[i].id}`).not.toBe(list[i - 1].bg);
  }
});

test('the page moves through light, subtle grey, mint and dark green', async ({ page }) => {
  await page.goto('/en/');
  const t = await tokens(page, ['--bg', '--surface', '--green-50', '--green-900', '--green-950']);
  const seen = (await bands(page)).map((b) => b.bg);
  for (const token of ['--surface', '--green-50']) expect(seen, token).toContain(t[token]);
  // Light stays the page's ground; dark returns more than once between the hero and the footer.
  expect(seen.filter((c) => c === t['--bg']).length).toBeGreaterThanOrEqual(2);
  const dark = seen.filter((c) => c === t['--green-900'] || c === t['--green-950']);
  expect(dark.length).toBeGreaterThanOrEqual(4);
});

test('every heading reads on its own surface, 4.5:1 or more', async ({ page }) => {
  await page.goto('/en/');
  const low = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string) => {
      c.fillStyle = color;
      c.fillRect(0, 0, 1, 1);
      return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const out: string[] = [];
    for (const section of Array.from(document.querySelectorAll('main section'))) {
      const bg = lum(paint(getComputedStyle(section).backgroundColor));
      for (const line of Array.from(section.querySelectorAll('h1 > span, h2 > span'))) {
        const fg = lum(paint(getComputedStyle(line).color));
        const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        if (ratio < 4.5) out.push(`${section.id}: ${ratio.toFixed(2)}`);
      }
    }
    return out;
  });
  expect(low).toEqual([]);
});

test('the nav inks light over a dark section mid-page, and back over a light one', async ({
  page,
}) => {
  await page.goto('/en/');
  const nav = page.locator('#site-nav');
  const darkMid = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('main section[data-surface="dark"]'));
    return all.find((s) => s.id !== 'top')!.id;
  });
  // Under the bar, not just below it: scrollIntoView stops at the scroll padding (the nav's
  // height), which leaves the previous section under the bar.
  const under = (id: string) =>
    page.evaluate(
      (id) =>
        window.scrollTo({ top: document.getElementById(id)!.offsetTop + 100, behavior: 'instant' }),
      id,
    );
  await under(darkMid);
  await expect(nav).toHaveAttribute('data-tone', 'dark');
  await under('save');
  await expect(nav).toHaveAttribute('data-tone', 'light');
});
