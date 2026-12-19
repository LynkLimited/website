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

test('while joining, the button shows the Lynk loader drawing forward and back (R68)', async ({
  page,
}) => {
  let release = () => {};
  const held = new Promise<void>((r) => (release = r));
  await mockEndpoint(page, async (route) => {
    await held;
    await route.fulfill({ status: 201, headers: cors, json: { status: 'joined' } });
  });
  await open(page);
  await fillValid(page);
  await submit(page).click();
  const loader = submit(page).locator('[data-logo-loader]');
  await expect(loader).toBeVisible();
  await expect(loader).toHaveAttribute('aria-hidden', 'true');
  // The animation runs on the mark itself, so the line and the last dot share one number.
  const motion = await loader.evaluate((el) => {
    const c = getComputedStyle(el);
    return {
      name: c.animationName,
      count: c.animationIterationCount,
      direction: c.animationDirection,
    };
  });
  expect(motion).toEqual({ name: 'logo-draw', count: 'infinite', direction: 'alternate' });
  // Busy, not unavailable: the button stays solid while it can't be pressed twice.
  await expect(submit(page)).toHaveAttribute('aria-busy', 'true');
  await expect(submit(page)).toBeDisabled();
  await expect.poll(() => submit(page).evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  release();
  await expect(loader).toHaveCount(0);
});

test('under reduced motion the loader is the whole mark, still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  let release = () => {};
  const held = new Promise<void>((r) => (release = r));
  await page.route(ENDPOINT, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cors });
    }
    await held;
    await route.fulfill({ status: 201, headers: cors, json: { status: 'joined' } });
  });
  await page.goto('http://localhost:4173/en/');
  await expect(page.locator('#waitlist-hero[data-ready]')).toBeAttached();
  await fillValid(page);
  await submit(page).click();
  const stroke = submit(page).locator('[data-logo-loader] [data-logo-part="stroke"]');
  await expect(stroke).toBeVisible();
  expect(await stroke.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  expect(await stroke.evaluate((el) => getComputedStyle(el).strokeDasharray)).toBe('none');
  release();
  await context.close();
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

  test('focuses the hero field, and still does once it holds a number (the only form, R52)', async ({
    page,
  }) => {
    await open(page);
    await join(page).click();
    await expect(phone(page)).toBeFocused();
    await phone(page).fill('788123456');
    await phone(page).evaluate((el: HTMLInputElement) => el.blur());
    await join(page).click();
    await expect(phone(page)).toBeFocused();
    await expect(phone(page)).toHaveValue('788 123 456');
  });

  test('a modified click is left to the browser', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'desktop');
    await open(page);
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      join(page).click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await tab.waitForLoadState();
    expect(tab.url()).toMatch(/\/en\/#waitlist-hero$/);
    await expect(phone(page)).not.toBeFocused();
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

test.describe('the phone card', () => {
  const card = (page: Page) => hero(page).locator('[data-phone-card]');
  const caret = (page: Page) =>
    phone(page).evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]);

  test('typing 788123456 groups it as 788 123 456', async ({ page }) => {
    await open(page);
    await phone(page).click();
    await page.keyboard.type('788123456');
    await expect(phone(page)).toHaveValue('788 123 456');
    expect(await caret(page)).toEqual([11, 11]);
  });

  test('pasting +250788123456 shows 788 123 456 and still posts +250788123456', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const requests = await mockEndpoint(page);
    await open(page);
    await page.evaluate(() => navigator.clipboard.writeText('+250788123456'));
    await phone(page).click();
    await page.keyboard.press('ControlOrMeta+V');
    await expect(phone(page)).toHaveValue('788 123 456');
    await consent(page).check();
    await submit(page).click();
    await expect(page.getByText(en.waitlist.success)).toBeVisible();
    expect(requests[0].phone).toBe('+250788123456');
  });

  test('pasting a number wrapped in invisible format characters, as iPhone Contacts copies it, still joins', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const requests = await mockEndpoint(page);
    await open(page);
    await page.evaluate(() => navigator.clipboard.writeText('\u202D+250788123456\u202C'));
    await phone(page).click();
    await page.keyboard.press('ControlOrMeta+V');
    // Exactly the grouped digits: no U+202D or U+202C left in the field.
    await expect(phone(page)).toHaveValue('788 123 456');
    await consent(page).check();
    await submit(page).click();
    await expect(page.getByText(en.waitlist.success)).toBeVisible();
    expect(requests[0].phone).toBe('+250788123456');
  });

  test('typing 07881234567 stays exactly as typed and submits as invalid', async ({ page }) => {
    await open(page);
    await phone(page).fill('07881234567');
    await expect(phone(page)).toHaveValue('07881234567');
    await consent(page).check();
    await submit(page).click();
    await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(en.waitlist.errors.invalid);
    await expect(phone(page)).toHaveValue('07881234567');
  });

  test('typing in the middle keeps the caret after the typed digit', async ({ page }) => {
    await open(page);
    await phone(page).click();
    await page.keyboard.type('788456');
    await expect(phone(page)).toHaveValue('788 456');
    await phone(page).evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3));
    await page.keyboard.type('1');
    await expect(phone(page)).toHaveValue('788 145 6');
    expect(await caret(page)).toEqual([5, 5]);
    await page.keyboard.type('2');
    await expect(phone(page)).toHaveValue('788 124 56');
    expect(await caret(page)).toEqual([6, 6]);
  });

  test('backspace just after a group gap deletes the digit before it', async ({ page }) => {
    await open(page);
    await phone(page).click();
    await page.keyboard.type('788123');
    await phone(page).evaluate((el: HTMLInputElement) => el.setSelectionRange(4, 4));
    await page.keyboard.press('Backspace');
    await expect(phone(page)).toHaveValue('781 23');
    expect(await caret(page)).toEqual([2, 2]);
  });

  test('a click on the card outside the input, even on the chip, lands at the end of the field', async ({
    page,
  }) => {
    await open(page);
    await phone(page).fill('788 123');
    await phone(page).evaluate((el: HTMLInputElement) => el.blur());
    await page.locator('#waitlist-hero-prefix').click();
    await expect(phone(page)).toBeFocused();
    expect(await caret(page)).toEqual([7, 7]);
  });

  test('an invalid number gives the card a danger border and the error sits below it', async ({
    page,
  }) => {
    await open(page);
    const before = await card(page).evaluate((el) => getComputedStyle(el).borderTopColor);
    await phone(page).fill('688');
    await submit(page).click();
    const error = page.locator('#waitlist-hero-phone-error');
    await expect(error).toBeVisible();
    // tokens.css --danger: 4 74% 46%
    await expect
      .poll(() => card(page).evaluate((el) => getComputedStyle(el).borderTopColor))
      .toBe('rgb(204, 42, 30)');
    expect(before).not.toBe('rgb(204, 42, 30)');
    const cardBox = (await card(page).boundingBox())!;
    const errorBox = (await error.boundingBox())!;
    expect(errorBox.y).toBeGreaterThanOrEqual(cardBox.y + cardBox.height);
    expect(await card(page).locator('#waitlist-hero-phone-error').count()).toBe(0);
  });

  /** Outline and border of a phone card, as painted. */
  const ringOf = (target: ReturnType<Page['locator']>) => () =>
    target.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        style: s.outlineStyle,
        width: s.outlineWidth,
        color: s.outlineColor,
        border: s.borderTopColor,
      };
    });
  // --green-700 (156 82% 27%) rings light sections. The dark tone's green-300 ring is covered by
  // the footer tests (sections-d) and the WaitlistForm unit tests: no dark form is on the page.
  const green700 = 'rgb(12, 125, 80)';
  // --danger: 4 74% 46%.
  const red = 'rgb(204, 42, 30)';

  test('focusing the field rings the whole card in the focus colour; invalid turns only the border red', async ({
    page,
  }) => {
    await open(page);
    const ring = ringOf(card(page));
    expect((await ring()).style).toBe('none');
    await phone(page).focus();
    // The border eases over 250ms, so wait for it to settle. It joins the ring.
    await expect
      .poll(ring)
      .toEqual({ style: 'solid', width: '2px', color: green700, border: green700 });
    await phone(page).fill('688');
    await submit(page).click();
    await expect(phone(page)).toBeFocused();
    // The ring keeps the brand focus colour (4.97:1 on bg); only the border says "invalid".
    await expect.poll(ring).toEqual({ style: 'solid', width: '2px', color: green700, border: red });
  });

  test('a long number inserted in one event is never cut down to a valid one', async ({ page }) => {
    const requests = await mockEndpoint(page);
    await open(page);
    await phone(page).click();
    // 12 digits with a leading 0: invalid. A 20-character limit used to cut it to 0788123456.
    await page.keyboard.insertText('0 7 8 8 1 2 3 4 5 6 7 8');
    await expect(phone(page)).toHaveValue('0 7 8 8 1 2 3 4 5 6 7 8');
    await consent(page).check();
    await submit(page).click();
    await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(en.waitlist.errors.invalid);
    expect(requests).toHaveLength(0);
  });

  for (const raw of ['00788123456', '+250 (0) 788 123 456']) {
    test(`${raw} typed key by key never shows as a valid number`, async ({ page }) => {
      const requests = await mockEndpoint(page);
      await open(page);
      await phone(page).click();
      await page.keyboard.type(raw);
      const shown = await phone(page).inputValue();
      expect(shown).not.toBe('788 123 456');
      expect(shown.replace(/\D/g, '')).toBe(raw.replace(/\D/g, ''));
      await consent(page).check();
      await submit(page).click();
      await expect(page.locator('#waitlist-hero-phone-error')).toHaveText(
        en.waitlist.errors.invalid,
      );
      expect(requests).toHaveLength(0);
    });
  }
});
