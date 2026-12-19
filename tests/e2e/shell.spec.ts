import { expect, test } from '@playwright/test';

const sectionIds = [
  'top',
  'features',
  'circles',
  'invest',
  'save',
  'go-out',
  'how-it-works',
  'security',
  'faq',
  'join',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/en/');
});

test('rail rules show from 1024px up only', async ({ page }, info) => {
  const display = await page.evaluate(
    () => getComputedStyle(document.querySelector('.rail')!, '::before').display,
  );
  if (info.project.name === 'desktop') expect(display).not.toBe('none');
  else expect(display).toBe('none');
});

test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('every section id exists exactly once', async ({ page }) => {
  for (const id of sectionIds) await expect(page.locator(`section#${id}`)).toHaveCount(1);
  await expect(page.locator('section#social-proof')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('the logo is visible', async ({ page }) => {
  await expect(page.getByRole('img', { name: 'Lynk' }).first()).toBeVisible();
});

test('component CSS sits in the components layer so utilities can override it', async ({
  page,
}) => {
  const layers = await page.evaluate(() => {
    const found: string[] = [];
    const walk = (rules: CSSRuleList, layer: string) => {
      for (const r of Array.from(rules)) {
        if (r instanceof CSSLayerBlockRule) walk(r.cssRules, r.name);
        else if (
          r instanceof CSSStyleRule &&
          /^\.(rail|section|section-pad|dot-grid)$/.test(r.selectorText)
        )
          found.push(`${r.selectorText}@${layer}`);
        else if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules, layer);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules, '');
    return found;
  });
  expect(layers).toContain('.rail@components');
  expect(layers).toContain('.section@components');
  expect(layers).toContain('.section-pad@components');
  expect(layers.filter((l) => l.endsWith('@'))).toEqual([]);
});
