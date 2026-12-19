import { readFileSync } from 'node:fs';
import { expect, test, type Page, type Route } from '@playwright/test';

const ENDPOINT = 'https://waitlist.test/join';
const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'));
const en = load('en');
const catalogues = { en, rw: load('rw'), fr: load('fr') };
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
};

type Sent = Record<string, unknown>;

/** Answers the endpoint with `reply`, recording every JSON body sent. */
async function mockEndpoint(
  page: Page,
  reply: (route: Route) => Promise<void> = (route) =>
    route.fulfill({ status: 201, headers: cors, json: { status: 'joined' } }),
) {
  const requests: Sent[] = [];
  await page.route(ENDPOINT, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cors });
    }
    requests.push(route.request().postDataJSON());
    await reply(route);
  });
  return requests;
}

/** The form posts natively until React takes over, so wait for `data-ready`. */
async function open(page: Page, locale = 'en') {
  await page.goto(`/${locale}/`);
  await expect(page.locator('#waitlist-hero[data-ready]')).toBeAttached();
  await expect(page.locator('#waitlist-final[data-ready]')).toBeAttached();
}

const hero = (page: Page) => page.locator('#waitlist-hero');
const phone = (page: Page) => hero(page).locator('input[data-field=phone]');
const consent = (page: Page) => hero(page).locator('input[name=consent]');
const submit = (page: Page) => hero(page).locator('button[type=submit]');

async function fillValid(page: Page, number = '788123456') {
  await phone(page).fill(number);
  await consent(page).check();
}

for (const locale of ['en', 'rw', 'fr'] as const) {
  test(`invalid number shows the ${locale} error and focuses the field`, async ({ page }) => {
    await open(page, locale);
    await phone(page).fill('688');
    await consent(page).check();
    await submit(page).click();
    const error = page.locator('#waitlist-hero-phone-error');
    await expect(error).toHaveText(catalogues[locale].waitlist.errors.invalid);
    await expect(phone(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(phone(page)).toHaveAttribute('aria-describedby', /waitlist-hero-phone-error/);
    await expect(phone(page)).toBeFocused();
    await expect(hero(page).getByRole('status')).toHaveText(
      catalogues[locale].waitlist.errors.summary,
    );
  });
}

test('empty number says so, and the phone is focused before the consent box', async ({ page }) => {
  await open(page);
  await submit(page).click();
  await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(en.waitlist.errors.empty);
  await expect(page.locator('#waitlist-hero-consent-error')).toHaveText(en.waitlist.errors.consent);
  await expect(phone(page)).toBeFocused();
});

test('missing consent shows the consent error and focuses the checkbox', async ({ page }) => {
  await open(page);
  await phone(page).fill('788123456');
  await submit(page).click();
  await expect(page.locator('#waitlist-hero-consent-error')).toHaveText(en.waitlist.errors.consent);
  await expect(consent(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(consent(page)).toBeFocused();
  await expect(page.locator('#waitlist-hero-phone-error')).toHaveCount(0);
});

test('a valid sign-up posts the contract JSON and replaces the form with a focused confirmation', async ({
  page,
}) => {
  const requests = await mockEndpoint(page);
  await open(page);
  await fillValid(page);
  await submit(page).click();

  const confirmation = page.locator('div[tabindex="-1"]', { hasText: en.waitlist.success });
  await expect(confirmation).toBeVisible();
  await expect(confirmation).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: en.waitlist.success })).toBeVisible();
  await expect(hero(page)).toHaveCount(0);
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    phone: '+250788123456',
    consent: true,
    locale: 'en',
    source: 'hero',
    hp: '',
  });
  expect(requests[0].elapsedMs).toBeGreaterThan(0);
});

test('an already-joined number gets its own confirmation', async ({ page }) => {
  await mockEndpoint(page, (route) =>
    route.fulfill({ status: 200, headers: cors, json: { status: 'already_joined' } }),
  );
  await open(page);
  await fillValid(page);
  await submit(page).click();
  await expect(page.getByText(en.waitlist.alreadyJoined)).toBeFocused();
});

test('a server 422 never renders server text, only the catalogue error', async ({ page }) => {
  await mockEndpoint(page, (route) =>
    route.fulfill({
      status: 422,
      headers: cors,
      json: { error: 'invalid_phone', message: 'LEAK' },
    }),
  );
  await open(page);
  await fillValid(page);
  await submit(page).click();
  await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(en.waitlist.errors.invalid);
  await expect(phone(page)).toBeFocused();
  await expect(page.getByText('LEAK')).toHaveCount(0);
});

test('a 429 shows the rate-limit copy', async ({ page }) => {
  await mockEndpoint(page, (route) => route.fulfill({ status: 429, headers: cors }));
  await open(page);
  await fillValid(page);
  await submit(page).click();
  await expect(hero(page).getByRole('status')).toHaveText(en.waitlist.rateLimited);
  await expect(submit(page)).toHaveText(en.waitlist.retry);
});

test('a 500 offers a retry and keeps what was typed', async ({ page }) => {
  await mockEndpoint(page, (route) => route.fulfill({ status: 500, headers: cors }));
  await open(page);
  await fillValid(page, '788 123 456');
  await submit(page).click();
  await expect(hero(page).getByRole('status')).toHaveText(en.waitlist.errors.generic);
  await expect(submit(page)).toHaveText(en.waitlist.retry);
  await expect(submit(page)).toBeEnabled();
  await expect(phone(page)).toHaveValue('788 123 456');
});

test('a network timeout gives the same retry state', async ({ page }) => {
  await mockEndpoint(page, (route) => route.abort('timedout'));
  await open(page);
  await fillValid(page, '788 123 456');
  await submit(page).click();
  await expect(hero(page).getByRole('status')).toHaveText(en.waitlist.errors.generic);
  await expect(submit(page)).toHaveText(en.waitlist.retry);
  await expect(phone(page)).toHaveValue('788 123 456');
});

test('double-clicking submit sends one request and disables the button while joining', async ({
  page,
}) => {
  const requests = await mockEndpoint(page, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.fulfill({ status: 201, headers: cors, json: { status: 'joined' } });
  });
  await open(page);
  await fillValid(page);
  await submit(page).dblclick();
  await expect(submit(page)).toBeDisabled();
  await expect(submit(page)).toHaveText(en.waitlist.joining);
  await expect(page.getByText(en.waitlist.success)).toBeVisible();
  expect(requests).toHaveLength(1);
});

test('analytics: only constant events, and never a phone number', async ({ page }) => {
  await page.addInitScript(() => {
    const calls: unknown[][] = [];
    (window as unknown as { __calls: unknown[][] }).__calls = calls;
    (window as unknown as { plausible: (...a: unknown[]) => void }).plausible = (...a) =>
      calls.push(a);
  });
  await mockEndpoint(page);
  await open(page);
  await fillValid(page);
  await submit(page).click();
  await expect(page.getByText(en.waitlist.success)).toBeVisible();
  const calls = await page.evaluate(() => (window as unknown as { __calls: unknown[][] }).__calls);
  expect(calls.map((c) => c[0]).filter((n) => String(n).startsWith('waitlist_'))).toEqual([
    'waitlist_start',
    'waitlist_submit',
    'waitlist_success',
  ]);
  expect(JSON.stringify(calls)).not.toMatch(/\d{7,}/);
});

test('input typed before hydration survives it', async ({ page }) => {
  const requests = await mockEndpoint(page);
  const held: Route[] = [];
  const scripts = /\/_next\/static\/chunks\/.*\.js/;
  await page.route(scripts, (route) => void held.push(route));
  await page.goto('/en/', { waitUntil: 'domcontentloaded' });
  await phone(page).fill('788123456');
  await consent(page).check();
  // A slow connection: the scripts arrive well after the visitor started filling the form.
  await page.waitForTimeout(1600);
  await page.unroute(scripts);
  for (const route of held) await route.continue();
  await expect(page.locator('#waitlist-hero[data-ready]')).toBeAttached();
  await expect(phone(page)).toHaveValue('788123456');
  await expect(consent(page)).toBeChecked();
  await submit(page).click();
  await expect(page.getByText(en.waitlist.success)).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0].phone).toBe('+250788123456');
  // Measured from navigation start, so a backend's minimum-fill-time check doesn't drop it.
  expect(requests[0].elapsedMs).toBeGreaterThanOrEqual(1500);
});

const failures = {
  '500': (route: Route) => route.fulfill({ status: 500, headers: cors }),
  '429': (route: Route) => route.fulfill({ status: 429, headers: cors }),
  timeout: (route: Route) => route.abort('timedout'),
};
for (const [name, reply] of Object.entries(failures)) {
  for (const how of ['click', 'keyboard'] as const) {
    test(`focus returns to the submit button after a ${name} (${how})`, async ({ page }) => {
      await mockEndpoint(page, reply);
      await open(page);
      await fillValid(page);
      if (how === 'click') await submit(page).click();
      else {
        await submit(page).focus();
        await page.keyboard.press('Enter');
      }
      await expect(submit(page)).toHaveText(en.waitlist.retry);
      await expect(submit(page)).toBeFocused();
    });
  }
}

test('a stale server error does not mask validation after a retry', async ({ page }) => {
  await mockEndpoint(page, (route) => route.fulfill({ status: 500, headers: cors }));
  await open(page);
  await fillValid(page);
  await submit(page).click();
  await expect(hero(page).getByRole('status')).toHaveText(en.waitlist.errors.generic);
  await phone(page).fill('688');
  await submit(page).click();
  await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(en.waitlist.errors.invalid);
  await expect(hero(page).getByRole('status')).toHaveText(en.waitlist.errors.summary);
  await expect(page.getByText(en.waitlist.errors.generic)).toHaveCount(0);
  await expect(submit(page)).toHaveText(en.waitlist.submit);
});

/** The element's top edge must clear the fixed header, which `toBeVisible` does not check. */
async function expectBelowNav(page: Page, selector: string) {
  const nav = (await page.locator('#site-nav').boundingBox())!;
  await expect
    .poll(async () => (await page.locator(selector).boundingBox())?.y ?? -1)
    .toBeGreaterThanOrEqual(nav.y + nav.height);
}

test('the form anchor clears the nav', async ({ page }) => {
  await page.goto('/en/#waitlist-hero');
  await expectBelowNav(page, '#waitlist-hero');
});

test('the joined confirmation clears the nav with JavaScript on', async ({ page }) => {
  await page.goto('/en/?joined=1#joined');
  await expectBelowNav(page, '#joined');
});

test.describe('the Join button', () => {
  const join = (page: Page) => page.locator('#site-nav').getByRole('link', { name: /^Join/ });

  test('focuses the hero field, then the final one once the hero has a number', async ({
    page,
  }) => {
    await open(page);
    await join(page).click();
    await expect(phone(page)).toBeFocused();
    await phone(page).fill('788123456');
    await join(page).click();
    await expect(page.locator('#waitlist-final input[data-field=phone]')).toBeFocused();
  });

  test('after a hero success it focuses the confirmation', async ({ page }) => {
    await mockEndpoint(page);
    await open(page);
    await fillValid(page);
    await submit(page).click();
    await expect(page.getByText(en.waitlist.success)).toBeFocused();
    await page.locator('#site-nav').getByRole('link', { name: /^Join/ }).click();
    await expect(page.locator('#waitlist-hero-done')).toBeFocused();
  });

  test('on a legal page it stays a link to the home form', async ({ page }) => {
    await page.goto('/en/privacy/');
    await expect(join(page)).toHaveAttribute('href', '/en/#waitlist-hero');
    await join(page).click();
    await expect(page).toHaveURL(/\/en\/#waitlist-hero$/);
    await expect(hero(page)).toBeAttached();
  });

  test('in the mobile sheet closes the sheet, then focuses the hero field', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile');
    await open(page);
    await page.locator('#site-nav').getByRole('button', { name: 'Menu', exact: true }).click();
    const sheet = page.getByRole('dialog');
    await sheet.getByRole('link', { name: en.nav.join }).click();
    await expect(sheet).toHaveCount(0);
    await expect(phone(page)).toBeFocused();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the form posts URL-encoded fields natively', async ({ page }) => {
    await page.route(ENDPOINT, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<p>ok</p>' }),
    );
    await page.goto('/en/');
    await phone(page).fill('788123456');
    await consent(page).check();
    const [request] = await Promise.all([page.waitForRequest(ENDPOINT), submit(page).click()]);
    expect(request.method()).toBe('POST');
    expect(request.headers()['content-type']).toContain('application/x-www-form-urlencoded');
    const body = request.postData() ?? '';
    for (const part of [
      'phone=788123456',
      'dialCode=%2B250',
      'consent=on',
      'locale=en',
      'source=hero',
    ]) {
      expect(body).toContain(part);
    }
    expect(body).not.toContain('elapsedMs');
  });

  test('the joined confirmation clears the nav', async ({ page }) => {
    await page.goto('/en/?joined=1#joined');
    await expectBelowNav(page, '#joined');
  });

  test('the joined confirmation shows only on #joined', async ({ page }) => {
    await page.goto('/en/?joined=1#joined');
    await expect(page.locator('#joined')).toBeVisible();
    await expect(page.locator('#joined')).toHaveText(en.waitlist.success);
    await page.goto('/en/');
    await expect(page.locator('#joined')).toBeHidden();
  });
});
