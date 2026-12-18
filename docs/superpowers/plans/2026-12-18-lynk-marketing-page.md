# Lynk Marketing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Lynk's pre-launch marketing page: 13 sections in English, Kinyarwanda and French, exported as a static Next.js site whose one job is collecting waitlist phone numbers.

**Architecture:**
- Next.js 16 App Router with `output: 'export'` and next-intl prefix routing (`/en/`, `/rw/`, `/fr/`).
- Every section is a server component.
- All browser JavaScript lives in three client islands: the nav, the waitlist form, and one `MotionRoot`.
- `MotionRoot` dynamically imports GSAP after first paint and animates whatever server components mark with `data-reveal` / `data-moment` attributes.
- Risky claims are switched on and off from one flags file.

**Tech Stack:**
- next 16.5.3, react 19.3.1, next-intl 4.17.4
- tailwindcss 4.3.5 with @tailwindcss/postcss
- gsap 3.15.1 (ScrollTrigger, SplitText)
- @phosphor-icons/react 2.1.10, imported from the `/ssr` entry in server components
- Satoshi woff2, self-hosted with `next/font/local`
- Vitest 5, @playwright/test 1.66, @axe-core/playwright 4.14
- sharp, serve

**Spec:**
- `docs/superpowers/specs/2026-12-18-lynk-marketing-page-design.md`, approved 18 Dec 2026.
- It builds on `docs/superpowers/specs/2026-12-18-lynk-marketing-plan.md`.
- Read both. Section numbers below (§n) refer to the design.

## Global Constraints

Every task's requirements include these.

**Build and routing**
- `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`.
- Locales `['en','rw','fr']`, default `en`, prefix always. `/` redirects to `/en/`.
- `next lint` no longer exists in Next 16. Lint with `eslint .`.

**Colour**
- Tokens are copied verbatim from the plan's "Tokens as CSS" block, as bare HSL channels.
- Utilities are exposed through `@theme inline` as `--color-<name>: hsl(var(--<name>))`.
- Primary button: `green-500` fill with `green-950` text; hover `green-600`. Never white text on `green-500`.

**Type**
- Satoshi only, weights 400 (body), 500 (headlines and UI), 700 (small emphasis). Inter is not used.
- Footer credit text: `Satoshi © Indian Type Foundry`.
- Fluid sizes, from a 360 px viewport to 1280 px:
  - Hero: 44→72 px, line height 1.05→1.02, −0.04em
  - Section headline: 32→48, 1.12→1.08, −0.03em
  - Card title: 20→24, 1.3→1.25, −0.01em
  - Body: 16→18, 1.55
  - Small: 13→14, 1.45
- Money amounts use `font-variant-numeric: tabular-nums`.

**Layout**
- Rail 1200 px, 12 columns, 24 px gutters.
- Side padding `clamp(20px, 4vw, 48px)`.
- Vertical rule lines from 1024 px up only.
- Section padding 80→128 px.
- Radii: 8 px (buttons, inputs), 12 px (cards), 32 px (phone frames).
- `scroll-margin-top` on sections clears the nav.

**Motion**
- Section headline words: `yPercent:100→0`, `autoAlpha:0→1`, `duration:0.5`, `ease:'power1.out'`, `stagger:0.015`, `start:'top 60%'`, `once:true`, with line masks.
- Blocks: `y:16→0`, `0.4s`, `power1.out`; batch stagger `0.06`.
- Nav, frosted after 8 px of scroll: background `bg/72%`, `backdrop-filter: blur(18px) saturate(1.8)`, a 1 px `line` bottom border, 300 ms.
- Nav hide: `translateY(-100%)`, 250 ms, `cubic-bezier(.455,.03,.515,.955)`.
- Hover: 250 ms ease-in-out. Press: `scale(.98)`.
- Hero intro is CSS only:
  - route line drawn over 1.2 s ease-in-out;
  - pill, form and phone fade up 16 px over 0.4 s, staggered 0.08 s.
- **The hero H1 is never hidden or split.**
- Reduced motion: nothing is split, nothing hidden, the route line is fully drawn, nav changes are instant.
- No counting-up numbers, no autoplaying video, no infinite loops.

**Claims**
- Every flag in `src/content/claims.ts` is `false` in v1.
- No partner logos. MoMo and Airtel appear as plain text only.

**Fixed copy (EN)**
- Hero H1: "Save, invest and go out." + "Together, with the people you trust."
- Hero line: "Lynk links you, your circle and your money. Built in Kigali."
- Save grey line: "Automatic saving, daily, weekly or monthly."
- Final CTA: "Bring your circle." + "Join the waitlist and be first in when we launch."
- Invest footnote: "Investing involves risk. The value of investments can go down as well as up."
- Footer disclaimer: "Lynk is a technology company, not a bank. Investments can go down as well as up."
- FAQ, "Who holds my money?": "At launch, licensed partners will hold your money, never Lynk. We'll name them here once agreements are signed."
- FAQ items with no business answer yet: "We'll share this before launch."
- Consent: "Text me about Lynk's launch. I agree to the privacy notice."
- Success: "You're on the list. We'll text you when Lynk launches."

**Performance**
- Lighthouse mobile: LCP < 2500 ms, CLS < 0.05, first-load bytes < 1,000,000.
- Initial JavaScript ≤ 150 KB gzipped.
- **GSAP is never in the initial chunks.**

**Accessibility**
- WCAG 2.2 AA.
- axe finds zero serious or critical violations at 390 and 1440 px.
- Touch targets at least 44 × 44 px at 390 px. Visible focus. Full keyboard use.

**Responsive**
- Widths verified: 360, 390, 412, 768, 1024, 1280, 1440, 1920, plus 844×390 landscape.

**Privacy**
- The phone number is never sent to analytics and never stored by the site.

**Originality**
- Nothing is copied from Bachs or Thepeer: no copy, assets or code.

**Commits**
- Commit only after Daniel has OK'd committing.
- Work on branch `feat/marketing-page`.

## Review Focus

1. **Pasted phone formats.**
   - Someone pastes `0788 123 456`, `+250 788-123-456` or `250788123456`. They expect it to be accepted as `+250788123456`.
   - A non-Rwandan number (`+256…`) gets a clear error.
   - Pinned in Task 6's unit tests.
2. **Slow 4G.**
   - A double-tap on submit sends exactly one request.
   - A hung or failed request ends in a retry state that keeps the typed number.
   - Pinned in Task 6's end-to-end tests.
3. **Long Kinyarwanda and French strings at 360 px.**
   - No horizontal overflow, no clipped headings, buttons, chips or nav items.
   - Pinned in Task 17.
4. **Anchor and deep links (`/rw/#faq`, nav → `#security`).**
   - The target heading is visible immediately, not stuck in a hidden pre-reveal state.
   - It isn't covered by the sticky nav.
   - Pinned in Task 14.
5. **Switching language mid-page.**
   - From the mobile menu after scrolling, the visitor lands on the same section in the new language.
   - A dismissed language suggestion stays dismissed across locales.
   - Pinned in Task 15.

---

## File map

```
next.config.ts  postcss.config.mjs  eslint.config.mjs  vitest.config.ts  playwright.config.ts
src/app/layout.tsx                      pass-through root layout
src/app/page.tsx                        redirect('/en/')
src/app/fonts.ts                        localFont Satoshi
src/app/fonts/Satoshi-{400,500,700}.woff2
src/app/sitemap.ts  src/app/robots.ts
src/app/[locale]/layout.tsx             <html lang>, fonts, provider, SiteNav, Footer, MotionRoot, LanguageSuggest
src/app/[locale]/page.tsx               composes the sections + JSON-LD
src/app/[locale]/{privacy,terms,og}/page.tsx
src/i18n/{routing,request,navigation}.ts
src/content/{claims,site,images}.ts     flags, site facts (placeholders), image manifest
src/lib/analytics.ts  src/lib/format.ts  src/lib/seo.ts
src/lib/waitlist/{phone,config,submit,focus}.ts
src/lib/motion/init.ts
src/components/Gate.tsx  src/components/AnalyticsScript.tsx
src/components/ui/{Section,TwoToneHeading,Eyebrow,Button,Pill,Card,CornerChip,PhoneFrame,ExampleTag,Picture}.tsx
src/components/brand/{Logo,RouteLine}.tsx
src/components/nav/{SiteNav,NavBar,MobileMenu,LanguageSwitch}.tsx
src/components/waitlist/WaitlistForm.tsx
src/components/sections/{Hero,Bento,Circles,Invest,Save,GoOut,HowItWorks,Security,SocialProof,Faq,FinalCta,Footer}.tsx
src/components/mockups/{HomeScreen,SaveGoal,ShareCard,Ticket,CircleRing,AddMoneySheet,Portfolio,EventRow,SplitSheet}.tsx
src/components/motion/MotionRoot.tsx
src/components/i18n/LanguageSuggest.tsx
src/styles/{tokens,globals}.css
messages/{en,rw,fr}.json
scripts/{build-images,build-og,check-budget,translation-review,lighthouse}.mjs
assets-src/images/*   public/images/*   public/og/*
tests/unit/*.test.ts(x)   tests/unit/helpers/color.ts   tests/e2e/*.spec.ts
docs/{assets,waitlist-contract,translation-review}.md   README.md
```

**Section ids**, used by anchors and tests: `top` (hero), `features`, `circles`, `invest`, `save`, `go-out`, `how-it-works`, `security`, `social-proof`, `faq`, `join` (final CTA).

**Nav order**, as the plan sets it: Save, Invest, Go out, Circles, Security.

**Data attributes** the motion layer reads:
- `data-reveal="words"`: section `h2` only.
- `data-reveal="fade"`
- `data-reveal-batch`: a container whose children fade up as a batch.
- `data-moment="goal"|"ring"|"split"`
- `data-mockup`: always together with `inert` and `aria-hidden="true"`.

---

### Task 1: Scaffold, tokens, fonts, test harness

**Files:**
- Create: the Next app scaffold; `src/styles/tokens.css`; `src/styles/globals.css`; `src/app/fonts.ts`; `src/app/fonts/Satoshi-{400,500,700}.woff2`; `vitest.config.ts`; `playwright.config.ts`; `tests/unit/helpers/color.ts`
- Test: `tests/unit/tokens.test.ts`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - Tailwind colour utilities for every token: `bg-bg`, `text-ink`, `text-body`, `text-muted`, `border-line`, `bg-surface`, `bg-green-50…950`, `text-danger`, `text-warning`, `text-info`, `bg-primary`, `text-primary-ink`.
  - `satoshi` (from `src/app/fonts.ts`) with `variable: '--font-satoshi'`.
  - Type utilities `.text-hero`, `.text-section`, `.text-card`, `.text-body-fluid`, `.text-small`, each a fluid `clamp()` from the Global Constraints.
  - Scripts: `test` (`vitest run`), `test:e2e` (`playwright test`), `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `format` (`prettier --write .`), `build`, `serve` (`serve out -l 4173`).
  - `vitest.config.ts`: `environment: 'node'`, `include: ['tests/unit/**/*.test.{ts,tsx}']`, `resolve.alias: { '@': '<root>/src' }`, `esbuild: { jsx: 'automatic' }`. Later tasks render server components with `react-dom/server`, so no jsdom.

- [ ] **Step 1: Create the branch and scaffold.**
  - `git checkout -b feat/marketing-page`.
  - Run `npx create-next-app@16.5.3` with TypeScript, Tailwind, ESLint, App Router, `src/` dir, import alias `@/*` and npm.
  - If it refuses the non-empty folder, scaffold into a temporary sibling folder and move everything except its `.git` into the repo. `docs/` stays.
- [ ] **Step 2: Install dependencies.**
  - `npm i next-intl@4.17.4 gsap@3.15.1 @phosphor-icons/react@2.1.10`
  - `npm i -D vitest@5 @playwright/test@1.66 @axe-core/playwright@4.14 sharp serve prettier`
  - `npx playwright install chromium`
- [ ] **Step 3: Fetch Satoshi.**
  - `curl -s "https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"` lists one woff2 URL per weight.
  - Download each one (prefix `https:`) to `src/app/fonts/Satoshi-<weight>.woff2`. Each is about 25 KB.
- [ ] **Step 4: Write the failing contrast test.**

```ts
// tests/unit/tokens.test.ts
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contrast, readRootTokens } from './helpers/color';

const t = readRootTokens(readFileSync('src/styles/tokens.css', 'utf8'));
// Minimums sit ~0.1 under the plan's published ratios, so rounding can't fail them
// but a mis-copied token will.
it.each([
  ['green-950', 'green-500', 6.2], ['green-950', 'green-600', 4.5], ['green-700', 'bg', 4.8],
  ['green-700', 'surface', 4.5], ['green-800', 'green-100', 6.8], ['body', 'bg', 10.4],
  ['muted', 'bg', 5.1], ['muted', 'surface', 4.7], ['danger', '#ffffff', 5.2],
  ['warning', '#ffffff', 4.7], ['info', '#ffffff', 4.8], ['green-400', 'green-900', 5.9],
  ['green-200', 'green-900', 9.0],
])('%s on %s >= %s', (fg, bg, min) => {
  expect(contrast(t[fg] ?? fg, t[bg] ?? bg)).toBeGreaterThanOrEqual(min);
});
it('copies every plan token', () => {
  for (const k of ['green-50','green-500','green-950','ink','body','muted','line','surface','bg','danger','warning','info'])
    expect(t[k]).toMatch(/^\d+ \d+% \d+%$/);
});
```

  - The helper `readRootTokens(css: string): Record<string, string>` parses only the `:root { … }` block.
  - `contrast(a: string, b: string): number` accepts either HSL channel strings or hex and returns the WCAG ratio.
- [ ] **Step 5: Run it and see it fail.** `npm test -- tokens`. Expected: FAIL, because `tokens.css` doesn't exist yet.
- [ ] **Step 6: Implement the styles.**
  - `tokens.css`: the plan's `:root` and `[data-theme='dark']` blocks, verbatim.
  - `globals.css`:
    - `@import "tailwindcss"; @import "./tokens.css";`
    - `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
    - an `@theme inline` block mapping every token, plus `--font-sans: var(--font-satoshi), system-ui, sans-serif`;
    - the five fluid type utilities.
  - `fonts.ts`: `localFont` with `src` set to the three weights, `variable: '--font-satoshi'`, `display: 'swap'`, `preload: true`.
- [ ] **Step 7: Configure Next.**
  - `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, `experimental.optimizePackageImports: ['@phosphor-icons/react']`.
  - `playwright.config.ts`:
    - `webServer`: `npm run build && npm run serve`, at `http://localhost:4173`, with env `NEXT_PUBLIC_WAITLIST_ENDPOINT=https://waitlist.test/join`;
    - `reuseExistingServer: !process.env.CI`;
    - two projects: `mobile` (viewport 390×844, `isMobile`, `hasTouch`) and `desktop` (1440×900).
- [ ] **Step 8: Write the smoke test.**
  - `tests/e2e/smoke.spec.ts` opens `/`.
  - It asserts that `getComputedStyle(document.body).fontFamily` contains `Satoshi`.
  - It asserts that the body background is `rgb(249, 251, 250)`.
  - The temporary `src/app/page.tsx` renders `<main className="bg-bg font-sans">Lynk</main>`. Task 2 replaces it.
- [ ] **Step 9: Run everything.** `npm test && npm run test:e2e -- smoke && npm run lint && npm run typecheck`. Expected: all pass. Also confirm `serve` returns `out/index.html` at `/`.
- [ ] **Step 10: Commit.** `chore: scaffold Next 16 static site with Lynk tokens, Satoshi and test harness`.

### Task 2: Locale routing, message catalogue, legal pages

**Files:**
- Create: `src/i18n/{routing,request,navigation}.ts`; `src/app/[locale]/layout.tsx`; `src/app/[locale]/page.tsx`; `src/app/[locale]/privacy/page.tsx`; `src/app/[locale]/terms/page.tsx`; `messages/{en,rw,fr}.json`
- Modify: `src/app/layout.tsx` (pass-through `({children}) => children`); `src/app/page.tsx` (`redirect('/en/')`); `next.config.ts` (wrap with `createNextIntlPlugin()`); `tests/e2e/smoke.spec.ts` (open `/en/` instead of `/`)
- Test: `tests/unit/messages.test.ts`, `tests/e2e/locales.spec.ts`

**Interfaces:**
- Produces:
  - `routing = defineRouting({ locales: ['en','rw','fr'], defaultLocale: 'en', localePrefix: 'always' })`
  - `type Locale = (typeof routing.locales)[number]`
  - `Link`, `getPathname` from `createNavigation(routing)`
  - `[locale]/layout.tsx`:
    - `generateStaticParams()` returns one entry per locale;
    - it calls `setRequestLocale` and renders `<html lang={locale}>`, `<body className={satoshi.variable + ' font-sans bg-bg text-body'}>` and `<NextIntlClientProvider>`;
    - `<main id="main" tabIndex={-1}>` wraps the children. `tabIndex` lets the skip link move focus there.
  - Messages: one namespace per section (`meta, nav, hero, bento, circles, invest, save, goOut, howItWorks, security, socialProof, faq, finalCta, footer, waitlist, langSuggest, privacy, terms, mockups`). Strings are filled in by the task that owns each section.

- [ ] **Step 1: Write the failing tests.**

```ts
// tests/unit/messages.test.ts
import en from '../../messages/en.json'; import rw from '../../messages/rw.json'; import fr from '../../messages/fr.json';
const flat = (o: object, p = ''): Record<string, string> => Object.entries(o).reduce((a, [k, v]) =>
  typeof v === 'object' ? { ...a, ...flat(v, `${p}${k}.`) } : { ...a, [`${p}${k}`]: String(v) }, {});
const vars = (s: string) => [...s.matchAll(/\{(\w+)/g)].map(m => m[1]).sort();
it.each([['rw', rw], ['fr', fr]])('%s has exactly the en keys, non-empty, same ICU variables', (_, cat) => {
  const e = flat(en), c = flat(cat);
  expect(Object.keys(c).sort()).toEqual(Object.keys(e).sort());
  for (const k of Object.keys(e)) { expect(c[k].trim()).not.toBe(''); expect(vars(c[k])).toEqual(vars(e[k])); }
});
```

  - `tests/e2e/locales.spec.ts`:
    - for each locale, `/${l}/` has `html[lang="${l}"]`;
    - `/` ends at `/en/`;
    - `/en/privacy/` shows an `h1` and the visible draft notice "This notice is a draft and will be finalised before launch.";
    - `/fr/terms/` shows the "Coming before launch" stub in French.
- [ ] **Step 2: Run them and see them fail.** `npm test -- messages && npm run test:e2e -- locales`. Expected: FAIL.
- [ ] **Step 3: Implement routing, layouts and catalogues.**
  - The routing files and layouts as described above.
  - `request.ts` uses `getRequestConfig` with the awaited `requestLocale`, falls back to `routing.defaultLocale`, and imports `../../messages/${locale}.json`.
  - Write the privacy notice draft in EN as `privacy.*` keys covering the points in §7's legal links, plus `terms.*`. Give RW and FR first drafts now; Task 15 completes RW/FR.
- [ ] **Step 4: Check the redirect.** If `redirect('/en/')` doesn't produce an HTML redirect in `out/index.html` under static export, replace the root page with a static `<meta httpEquiv="refresh" content="0;url=/en/">` and an `<a href="/en/">` fallback.
- [ ] **Step 5: Run them and see them pass.** Expected: PASS.
- [ ] **Step 6: Commit.** `feat(i18n): static en/rw/fr routing, message catalogue, draft privacy and terms stub`.

### Task 3: Claims flags, site facts, analytics adapter

**Files:**
- Create: `src/content/claims.ts`, `src/content/site.ts`, `src/components/Gate.tsx`, `src/lib/analytics.ts`, `src/components/AnalyticsScript.tsx`
- Modify: `src/app/[locale]/layout.tsx` (render `<AnalyticsScript />`)
- Test: `tests/unit/claims.test.tsx`, `tests/unit/analytics.test.ts`

**Interfaces:**
- Produces:
  - `claims: ClaimFlags`, `type ClaimKey = 'licensedPartners'|'fundPartner'|'dataInRwanda'|'socialProof'|'waitlistCount'|'returnFigures'|'partnerLogos'`, `type ClaimFlags = Record<ClaimKey, boolean>`.
    - Each key carries a comment saying what must be signed or true first, taken from the plan's claims table.
  - `Gate({ claim, flags = claims, children }: { claim: ClaimKey; flags?: ClaimFlags; children: ReactNode })`
  - `site = { url: 'https://lynk.example', name: 'Lynk', legalName: 'PLACEHOLDER legal entity', contactEmail: 'hello@lynk.example', careersEmail: 'careers@lynk.example', social: { instagram: '#', x: '#', linkedin: '#' } }`
    - These are placeholders. §17 lists them as launch blockers.
  - `type AnalyticsEvent = 'waitlist_start'|'waitlist_submit'|'waitlist_success'|'waitlist_error'|'language_change'|'scroll_depth'`
  - `track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>): void`
    - It calls `globalThis.plausible?.(event, { props })`.
    - It drops any prop whose value contains a run of 7 or more digits.
  - `AnalyticsScript` renders `<script defer data-domain={new URL(site.url).host} src={process.env.NEXT_PUBLIC_ANALYTICS_SRC}>` only when that env var is set.

- [ ] **Step 1: Write the failing tests.**

```tsx
// tests/unit/claims.test.tsx
import { renderToStaticMarkup as html } from 'react-dom/server';
import { claims, type ClaimFlags } from '@/content/claims'; import { Gate } from '@/components/Gate';
it('ships every claim switched off', () => expect(Object.values(claims).every(v => v === false)).toBe(true));
it('hides gated content when the flag is false and shows it when true', () => {
  const off = { ...claims } as ClaimFlags, on = { ...claims, licensedPartners: true };
  expect(html(<Gate claim="licensedPartners" flags={off}>X</Gate>)).toBe('');
  expect(html(<Gate claim="licensedPartners" flags={on}>X</Gate>)).toBe('X');
});
```

```ts
// tests/unit/analytics.test.ts
it('forwards events with props', () => { const spy = vi.fn(); globalThis.plausible = spy;
  track('waitlist_submit', { source: 'hero', locale: 'en' });
  expect(spy).toHaveBeenCalledWith('waitlist_submit', { props: { source: 'hero', locale: 'en' } }); });
it('never forwards anything that looks like a phone number', () => { const spy = vi.fn(); globalThis.plausible = spy;
  track('waitlist_error', { source: 'hero', note: '+250788123456' });
  expect(JSON.stringify(spy.mock.calls)).not.toMatch(/\d{7,}/); });
it('is a no-op without plausible', () => { delete globalThis.plausible; expect(() => track('scroll_depth')).not.toThrow(); });
```

- [ ] **Step 2: Run them and see them fail.** `npm test -- claims analytics`. Expected: FAIL.
- [ ] **Step 3: Implement the files** to the interfaces above.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat: claims flags, site facts and privacy-safe analytics adapter`.

### Task 4: Page shell, primitives, logo

**Files:**
- Create: `src/components/ui/{Section,TwoToneHeading,Eyebrow,Button,Pill,Card,CornerChip,PhoneFrame,ExampleTag}.tsx`, `src/components/brand/{Logo,RouteLine}.tsx`, `src/app/icon.svg` (the logo mark on its own, as the favicon; Next serves file-based icons in static export). The favicon is a call; the design doesn't mention one.
- Modify: `src/styles/globals.css`; `src/app/[locale]/page.tsx` (render empty `<Section>`s with every section id, each with a placeholder `h2`, so later tasks fill them in place)
- Test: `tests/unit/two-tone-heading.test.tsx`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces:
  - `Section({ id, labelledBy, tone = 'default', className, children }: { id: string; labelledBy: string; tone?: 'default'|'tint'|'dark'|'darker'; ... })`
    - Renders `<section id aria-labelledby>`. It sits inside the rail with a full-width hairline on top.
    - Tones: `tint` = `green-50`, `dark` = `green-900`, `darker` = `green-950`.
    - Fluid padding of 80→128 px.
  - `TwoToneHeading({ as = 'h2', lead, rest, id, reveal = false, tone = 'light', className })`
    - Renders `<as id data-reveal={reveal ? 'words' : undefined}>{lead} <span className={tone==='light' ? 'text-muted' : 'text-green-200'}>{rest}</span></as>`.
    - Uses `.text-hero` for `h1` and `.text-section` otherwise.
  - `Button({ href, type = 'button', variant = 'primary', size = 'lg', children, className, ...rest })`
    - Renders an `<a>` when `href` is set, otherwise a `<button>`.
    - Primary: `bg-green-500 text-green-950 hover:bg-green-600`, 48 px tall at `lg`, radius 8, `active:scale-[.98]`, transitions 250 ms ease-in-out, visible 2 px focus ring in `green-700` offset 2.
    - `md` is 44 px tall below 1024 px, to meet the touch-target rule, and 40 px from 1024 px, as the design's nav button.
    - Secondary: a 1 px `ink` outline with `ink` text.
  - `Eyebrow({ icon, children })`
  - `Pill({ children, href?, linkLabel? })`: Bachs pill with a divider before `linkLabel →`.
  - `Card({ className, children })`: `bg-white`, 1 px `line` border, radius 12.
  - `CornerChip({ href, label })`: a 28 px `green-50` square with a Phosphor `ArrowUpRight`; `label` is its accessible name.
  - `PhoneFrame({ label, children })`: `<figure>` with radius 32 and `<figcaption className="sr-only">{label}</figcaption>`. Children are wrapped in `<div data-mockup inert aria-hidden="true">`.
  - `ExampleTag()`: a visible label reading the translated `mockups.example` ("Example").
  - `Logo({ variant: 'onLight'|'onDark', className })`: SVG mark plus a "lynk" wordmark set in Satoshi 700. The wrapper has `role="img" aria-label="Lynk"`.
  - `RouteLine({ className })`: SVG path with `pathLength=1` and class `route-line`.
- **Rail CSS:**
  - `.rail` has `max-width: calc(1200px + 2 * clamp(20px, 4vw, 48px))` and is centred.
  - `::before`/`::after` draw 1 px vertical `line` rules at both edges for the full height, `display: none` below 1024 px.
  - Section `border-top: 1px solid hsl(var(--line))` runs full-bleed, using a full-width pseudo-element so it crosses the rules.
  - `.dot-grid`: `radial-gradient(hsl(var(--line)/.6) 1px, transparent 1px) 0 0/24px 24px`, with a radial mask.
- **Logo geometry**, traced from `lynk-prototype/assets/lynk-logo.png` (950×360, mark in x 30–360):
  - top dot about (70, 62), r 33;
  - an L-stroke about 62 wide with round caps, from (70, 150) down to (70, 235) and right to (190, 235);
  - a ring centred about (262, 240), r 95, stroke 14;
  - an inner dot at the ring centre, r 33.
  - Colours: `onLight` mark `green-500`, ring `line`, wordmark `ink`. `onDark` mark `green-400`, ring `green-800`, wordmark white.
  - This is a stand-in until the designer's files arrive.

- [ ] **Step 1: Write the failing tests.**

```tsx
// tests/unit/two-tone-heading.test.tsx
const out = html(<TwoToneHeading id="h" lead="Own a piece of Rwanda." rest="Shares in the companies you use every day, and government bonds." reveal />);
expect(out).toMatch(/^<h2 id="h"[^>]*data-reveal="words"[^>]*>Own a piece of Rwanda\. <span class="[^"]*text-muted[^"]*">Shares/);
expect(html(<TwoToneHeading as="h1" lead="a" rest="b" />)).not.toContain('data-reveal');
```

  - `tests/e2e/shell.spec.ts`, desktop project:
    - `getComputedStyle(document.querySelector('.rail'), '::before').display !== 'none'`.
  - Mobile project:
    - the same check returns `'none'`.
  - Both projects:
    - the first Tab focuses a link named "Skip to content";
    - pressing Enter moves focus to `#main`;
    - every section id from the file map exists exactly once;
    - `getByRole('img', { name: 'Lynk' })` is visible.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the primitives, the rail CSS, the logo and the skip link** (the skip link goes in `[locale]/layout.tsx`).
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(ui): Bachs-style rail, rule lines, primitives and SVG stand-in logo`.

### Task 5: Navigation

**Files:**
- Create: `src/components/nav/SiteNav.tsx` (server; builds the items from `nav.*`), `NavBar.tsx` (client), `MobileMenu.tsx` (client), `LanguageSwitch.tsx` (client)
- Modify: `[locale]/layout.tsx` (render `<SiteNav />` before `#main`); `messages/*.json` (`nav.*`)
- Test: `tests/e2e/nav.spec.ts`

**Interfaces:**
- Consumes: `Logo`, `Button`, `Link`, `Locale`, `track`.
- Produces:
  - `<header id="site-nav" data-scrolled="true|false" data-hidden="true|false">`.
  - `NAV_ITEMS = ['save','invest','go-out','circles','security'] as const`, exported from `SiteNav.tsx`.
  - `<html data-menu-open>` is set while the mobile menu is open.
  - `LanguageSwitch({ locale }: { locale: Locale })` is a disclosure (a button with `aria-expanded` that reveals a list of links), not an ARIA menu.
    - Each link is labelled in its own language: "English", "Ikinyarwanda", "Français".
    - Its `href` is `/${l}/` plus the current `location.hash`.
    - Clicking one calls `track('language_change', { from, to })`.
  - The nav's Join button is `<Button href="#waitlist-hero" size="md">`. Task 6 adds the focus handler.

**Behaviour:**
- **Desktop (≥ 1024 px):** see §6 and the nav values in Global Constraints.
  - Below 1024 px: logo, a compact Join button, and a menu button whose two lines morph into an X.
- **Scroll state:**
  - `data-scrolled` is true past 8 px.
  - `data-hidden` becomes true when scrolling down past the hero's bottom edge, and false on any scroll up.
  - It's forced false while `:focus-within` the header or while the menu is open.
  - Use one passive scroll listener with `requestAnimationFrame` throttling.
- **Current section:** `aria-current="true"` goes on the link whose section crosses the viewport's 40% line.
  - Use one IntersectionObserver over every `main section[id]`. Only `NAV_ITEMS` ids get `aria-current`.
  - The same observer fires analytics: the first time any section crosses the line, it calls `track('scroll_depth', { section: id })`. That's design §11's "per section, from one observer".
- **Reduced motion:** the frosting and hide transitions are instant (`transition-duration: 0s`).
- **Mobile menu:**
  - `role="dialog" aria-modal="true" aria-label`.
  - Focus is trapped inside; Esc closes it; focus returns to the toggle; the page behind doesn't scroll.
  - Links are 22 px. Choosing a link closes the menu and scrolls to the section.

- [ ] **Step 1: Write the failing tests** in `tests/e2e/nav.spec.ts`.
  - Desktop:
    - five links in order Save, Invest, Go out, Circles, Security, plus a Join button and a language toggle;
    - scrolling 20 px sets `data-scrolled="true"` and `backdrop-filter` contains `blur(18px)`;
    - scrolling to y=2000 sets `data-hidden="true"`, then scrolling up 200 sets it to `"false"`;
    - with the nav hidden, focusing a nav link by Tab sets it to `"false"`;
    - scrolling `#invest` into view gives the Invest link `aria-current="true"`.
  - Mobile:
    - the links are hidden;
    - the menu button has `aria-expanded="false"`; clicking it sets `"true"`;
    - 20 Tab presses keep focus inside the dialog;
    - Escape closes it and the toggle is focused;
    - `html[data-menu-open]` is gone.
  - Both:
    - from `/en/#save`, opening the language switch and choosing "Français" lands on `/fr/#save`;
    - with the keyboard, Enter opens the switch and Escape closes it;
    - with `addInitScript` capturing `window.plausible` calls, scrolling `#invest` into view twice records exactly one `['scroll_depth', { props: { section: 'invest' } }]`;
    - with `reducedMotion: 'reduce'`, `#site-nav`'s computed `transition-duration` is `0s`.
- [ ] **Step 2: Run them and see them fail.** `npm run test:e2e -- nav`. Expected: FAIL.
- [ ] **Step 3: Implement the four components** as described above.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(nav): frosted Bachs nav with Thepeer hide-on-scroll, accessible mobile menu and language switch`.

### Task 6: Waitlist form

**Files:**
- Create: `src/lib/waitlist/{phone,config,submit,focus}.ts`, `src/components/waitlist/WaitlistForm.tsx`, `docs/waitlist-contract.md`
- Modify: `next.config.ts` (call `assertWaitlistEnv` with `process.env` values at load); `NavBar.tsx`/`MobileMenu.tsx` (Join calls `focusWaitlist()`); the `top` and `join` placeholder sections (render the two forms temporarily); `messages/*.json` (`waitlist.*`)
- Test: `tests/unit/{phone,waitlist-config,submit}.test.ts`, `tests/unit/waitlist-form.test.tsx`, `tests/e2e/waitlist.spec.ts`

**Interfaces:**
- Consumes: `Button`, `Locale`, `track`.
- Produces:
  - `normalizeRwandaPhone(input: string): { ok: true; national: string; e164: string } | { ok: false; error: 'empty' | 'invalid' }`
  - `type WaitlistEnv = { endpoint?: string; preview?: string; nodeEnv?: string }`
  - `type WaitlistMode = { mode: 'live'; endpoint: string } | { mode: 'disconnected' }`
  - `resolveWaitlistMode(env: WaitlistEnv): WaitlistMode`
  - `waitlistMode(): WaitlistMode` returns `resolveWaitlistMode({ endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT })`. Server components call it and pass the result down, so the mode is fixed at build time and testable.
  - `next.config.ts` calls `assertWaitlistEnv({ endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT, preview: process.env.LYNK_PREVIEW, nodeEnv: process.env.NODE_ENV })`. A local build without an endpoint is `LYNK_PREVIEW=1 npm run build`.
  - `assertWaitlistEnv(env): void`. It throws `Error` mentioning `NEXT_PUBLIC_WAITLIST_ENDPOINT` when `nodeEnv === 'production'`, `preview !== '1'` and there's no endpoint.
  - `type WaitlistPayload = { phone: string; consent: true; locale: Locale; source: 'hero' | 'final'; hp: string; elapsedMs: number }`
  - `type WaitlistResult = { kind: 'joined' | 'already_joined' | 'invalid_phone' | 'consent_required' | 'rate_limited' | 'error' }`
  - `submitWaitlist(endpoint: string, payload: WaitlistPayload, opts?: { timeoutMs?: number; fetchImpl?: typeof fetch }): Promise<WaitlistResult>`
    - `timeoutMs` defaults to 15000.
    - It POSTs JSON and maps statuses per §8: 201→joined, 200 with `already_joined`→already_joined, 422 with `error`→that kind, 429→rate_limited, anything else, a network failure or a timeout→error.
  - `focusWaitlist(doc = document): void`. It focuses `#waitlist-hero input[name=phone]`, or the `#waitlist-final` input if the hero input already has a value. It scrolls smoothly unless the visitor prefers reduced motion.
  - `WaitlistForm({ source, mode, tone = 'light' }: { source: 'hero' | 'final'; mode: WaitlistMode; tone?: 'light' | 'dark' })` renders `<form id={'waitlist-' + source} action={endpoint} method="post" noValidate>`.
    - Visible label `waitlist.phoneLabel`.
    - A static `+250` prefix element.
    - `<input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national">`.
    - Hidden `dialCode=+250`, `locale`, `source`, and a honeypot `hp` positioned off-screen with `tabIndex={-1}` and `autoComplete="off"`.
    - A required `consent` checkbox using the fixed consent copy, linking "privacy notice" to `/{locale}/privacy/`.
    - The submit button.
    - A polite live region.
  - **State flow:** idle → submitting (button disabled, label `waitlist.joining`) → `joined`/`already_joined` (the form is replaced with the fixed success copy) or an error message with the form kept.
  - **Disconnected mode** shows the `waitlist.disconnected` notice above the fields. Submitting sends nothing and moves focus to the notice.
  - **No-JavaScript confirmation (call):**
    - The contract's redirect target becomes `/{locale}/?joined=1#joined`; the design said `/{locale}?joined=1`.
    - The hero holds `<p id="joined" className="hidden target:block" role="status">` with the success copy.
    - CSS `:target` shows it with or without JavaScript. A static page can't read `?joined=1` without JavaScript.
  - **Analytics:** `waitlist_start` fires on first focus; `waitlist_submit`, `waitlist_success` and `waitlist_error` carry `{ source, locale }`.

- [ ] **Step 1: Write the failing unit tests.**

```ts
// tests/unit/phone.test.ts
it.each(['788123456', '0788 123 456', '+250 788-123-456', '250788123456', ' 7 8 8 1 2 3 4 5 6 '])('accepts %s', s =>
  expect(normalizeRwandaPhone(s)).toEqual({ ok: true, national: '788123456', e164: '+250788123456' }));
it.each(['688123456', '78812345', '07881234567', '+256788123456', 'abc'])('rejects %s', s =>
  expect(normalizeRwandaPhone(s)).toEqual({ ok: false, error: 'invalid' }));
it('flags empty input', () => expect(normalizeRwandaPhone('  ')).toEqual({ ok: false, error: 'empty' }));
```

```ts
// tests/unit/waitlist-config.test.ts
expect(() => assertWaitlistEnv({ nodeEnv: 'production' })).toThrow(/NEXT_PUBLIC_WAITLIST_ENDPOINT/);
expect(() => assertWaitlistEnv({ nodeEnv: 'production', preview: '1' })).not.toThrow();
expect(resolveWaitlistMode({ nodeEnv: 'development' })).toEqual({ mode: 'disconnected' });
expect(resolveWaitlistMode({ endpoint: 'https://x/join' })).toEqual({ mode: 'live', endpoint: 'https://x/join' });
```

```tsx
// tests/unit/waitlist-form.test.tsx: the "not connected" state (design §14)
const render = (mode: WaitlistMode) => html(
  <NextIntlClientProvider locale="en" messages={en}><WaitlistForm source="hero" mode={mode} /></NextIntlClientProvider>);
expect(render({ mode: 'disconnected' })).toContain(en.waitlist.disconnected);
expect(render({ mode: 'live', endpoint: 'https://x/join' })).not.toContain(en.waitlist.disconnected);
expect(render({ mode: 'live', endpoint: 'https://x/join' })).toContain('action="https://x/join"');
```

```ts
// tests/unit/submit.test.ts: fetchImpl returns new Response(body, { status })
it.each([[201, '{"status":"joined"}', 'joined'], [201, 'not json', 'joined'], [200, '{"status":"already_joined"}', 'already_joined'],
  [422, '{"error":"invalid_phone"}', 'invalid_phone'], [422, '{"error":"consent_required"}', 'consent_required'],
  [429, '', 'rate_limited'], [500, '', 'error']])('%s %s -> %s', async (status, body, kind) =>
  expect(await submitWaitlist(url, payload, { fetchImpl: async () => new Response(body, { status }) })).toEqual({ kind }));
it('maps network failure and timeout to error', async () => {
  expect(await submitWaitlist(url, payload, { fetchImpl: async () => { throw new TypeError('offline'); } })).toEqual({ kind: 'error' });
  expect(await submitWaitlist(url, payload, { timeoutMs: 20, fetchImpl: (_, i) => new Promise((_, rej) => i!.signal!.addEventListener('abort', () => rej(new Error('abort')))) })).toEqual({ kind: 'error' });
});
```

- [ ] **Step 2: Run them and see them fail.** `npm test -- phone waitlist-config submit waitlist-form`. Expected: FAIL.
- [ ] **Step 3: Implement `phone.ts`, `config.ts` and `submit.ts`.**
  - For `phone.ts`: strip everything except digits. Remove a leading `250` when 12 digits remain, or a leading `0` when 10 digits remain. A leading `+` that isn't followed by `250` → invalid. Then require `/^7\d{8}$/`.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Write the failing end-to-end tests** in `tests/e2e/waitlist.spec.ts`. Mock `https://waitlist.test/join` with `page.route`.
  - For each of `en`, `rw` and `fr`, typing `688` and submitting:
    - shows that catalogue's `waitlist.errors.invalid` text;
    - the input has `aria-invalid="true"` and an `aria-describedby` pointing at the error;
    - the input is focused.
  - Submitting without consent shows the consent error.
  - A valid number with consent and a 201 response:
    - the request JSON matches `{ phone: '+250788123456', consent: true, locale: 'en', source: 'hero', hp: '' }` with `elapsedMs > 0`;
    - the success copy is visible and present in the live region.
  - A 429 response shows the rate-limit copy.
  - A 500 response shows a retry and the input still holds `788 123 456`.
  - `route.abort('timedout')` gives the same retry state.
  - **Double submit:** the route waits 2 s; double-click submit; `requests.length === 1`.
  - **JavaScript disabled** (`javaScriptEnabled: false` context): typing `788123456`, ticking consent and submitting sends one POST with content type `application/x-www-form-urlencoded`, containing `phone=788123456`, `dialCode=%2B250`, `consent=on`, `locale=en`, `source=hero`.
  - **No-JS confirmation:** in the JavaScript-disabled context, `/en/?joined=1#joined` shows the success copy, and `/en/` doesn't.
  - **Analytics:** with `addInitScript` capturing `window.plausible` calls, the event names are `waitlist_start, waitlist_submit, waitlist_success`, and `JSON.stringify(calls)` has no `/\d{7,}/`.
  - **Nav Join:** clicking it focuses `#waitlist-hero input[name=phone]`. After filling the hero input, clicking it again focuses `#waitlist-final input[name=phone]`.
- [ ] **Step 6: Run them and see them fail.** `npm run test:e2e -- waitlist`. Expected: FAIL.
- [ ] **Step 7: Implement `WaitlistForm`, `focusWaitlist`, the nav wiring and the config assert.** Then write `docs/waitlist-contract.md`, the handoff to the backend project. It covers:
  - §8's request and response table;
  - the URL-encoded field list (no `elapsedMs`; `consent=on`);
  - the redirect to `/{locale}/?joined=1#joined`;
  - the server-side honeypot and minimum-fill-time checks;
  - the cross-origin settings for the production and preview domains.
- [ ] **Step 8: Run them and see them pass.** `npm test && npm run test:e2e -- waitlist nav`. Expected: PASS.
- [ ] **Step 9: Commit.** `feat(waitlist): +250 phone form with endpoint contract, no-JS post, retry states and safe analytics`.

### Task 7: Hero

**Files:**
- Create: `src/components/sections/Hero.tsx`, `src/components/mockups/HomeScreen.tsx`, `src/lib/format.ts`
- Modify: `src/app/[locale]/page.tsx` (replace the `top` placeholder); `globals.css` (`@keyframes route-draw` and `fade-up-16`, `.hero-intro` children delays of 0 / 0.08 / 0.16 s, a reduced-motion override); `messages/*.json` (`hero.*`, `mockups.home.*`)
- Test: `tests/unit/format.test.ts`, `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `TwoToneHeading as="h1"`, `Pill`, `WaitlistForm source="hero" mode={waitlistMode()}`, the `#joined` status line from Task 6, `PhoneFrame`, `RouteLine`, `.dot-grid`.
- Produces: `formatRwf(amount: number, locale: Locale): string`. It uses `Intl.NumberFormat` with tags `en-RW` / `fr-RW` / `rw-RW`, `style: 'currency'`, `currency: 'RWF'`, `currencyDisplay: 'code'`, `maximumFractionDigits: 0`.

**Layout:**
- Two columns from 1024 px: text and form on the left, the phone on the right with the `RouteLine` behind it. Stacked below 1024 px, with the phone capped at 70% width.
- `HomeScreen` shows a wallet balance card, a circle card (circle name, five initials, a progress bar) and an upcoming-event row. Amounts use `formatRwf`.
- Below the form: the fixed line "Pay with MoMo and Airtel Money", as text only.

- [ ] **Step 1: Write the failing tests.**
  - Unit: `expect(formatRwf(12000, 'en')).toBe('RWF 12,000')`, and the `fr` and `rw` outputs match `/RWF/` and `/12/`. Adjust the exact `en` string only if Node's ICU produces a different spacing, and record that in a comment.
  - End-to-end:
    - `page.goto('/en/', { waitUntil: 'domcontentloaded' })`, then `h1` has the accessible name "Save, invest and go out. Together, with the people you trust.", computed opacity `'1'`, and no `data-reveal`;
    - in a context with JavaScript disabled, the `h1` and the form are visible;
    - with `reducedMotion: 'reduce'`, `.route-line` has a computed `stroke-dashoffset` of `0px` and `.hero-intro > *` has `animation-name` `none`;
    - at 390×844, the phone input's bottom edge is < 844;
    - the Join submit button has background `rgb(20, 184, 118)`, colour `rgb(9, 37, 26)` and height ≥ 48;
    - the page contains the text "Pay with MoMo and Airtel Money" and no `img` whose alt matches `/momo|airtel|mtn/i`;
    - `[data-mockup]` contains no focusable element (query `a,button,input,[tabindex]:not([tabindex="-1"])`).
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the Hero, HomeScreen, `formatRwf` and the CSS intro** as described above.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(hero): two-tone hero with phone form, home-screen mockup and CSS route-line intro`.

### Task 8: Bento grid

**Files:**
- Create: `src/components/sections/Bento.tsx`, `src/components/mockups/{SaveGoal,ShareCard,Ticket,CircleRing,AddMoneySheet}.tsx`
- Modify: `page.tsx` (`features`); `messages/*.json` (`bento.*`)
- Test: `tests/e2e/bento.spec.ts`

**Interfaces:**
- Consumes: `Section`, `TwoToneHeading reveal`, `Card`, `CornerChip`, `formatRwf`.
- Produces: the mockup components, each with no props and `data-mockup inert aria-hidden`. `SaveGoal` carries `data-moment="goal"` on its bar and `CircleRing` carries `data-moment="ring"` on its ring, for Task 14.

**Layout:**
- The card grid container carries `data-reveal-batch`.
- Cards in order: Save (wide), Invest, Go out, Circles, Pay. The card bodies are the plan's lines ("Set a goal and let it grow." and so on).
- Each card has an sr-only one-sentence description of its mockup.
- The `ShareCard` shows "BK Group" and an inert amount field.
- `AddMoneySheet` lists "MoMo" and "Airtel Money" as text.
- Corner chips link to `#save`, `#invest`, `#go-out`, `#circles`. The Pay card has no chip, because there's no Pay section.
- Grid: 1 column below 640 px, 2 from 640 px, and the 2 + 3 layout (Save spanning wider in row 1) from 1024 px.
- Mockups use container queries: `@container` on the card, and the mockup scales its internal layout at `@[22rem]`.

- [ ] **Step 1: Write the failing tests.**
  - The five card titles are visible.
  - Group the cards' `boundingBox().y` values:
    - 360 px: 5 distinct rows;
    - 768 px: 3 rows;
    - 1280 px: 2 rows, with counts `[2, 3]`.
  - Chip `href`s equal `['#save','#invest','#go-out','#circles']`.
  - There are no focusable elements inside any `[data-mockup]`.
  - There's no `img` inside `#features`.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the section and the five mockups.**
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(bento): five product cards with live-UI mockups and container queries`.

### Task 9: Image pipeline and sourced placeholders

**Files:**
- Create: `scripts/build-images.mjs`, `src/components/ui/Picture.tsx`, `src/content/images.ts`, `assets-src/images/*`, `public/images/*` (generated, committed), `docs/assets.md`
- Test: `tests/unit/images.test.ts`

**Interfaces:**
- Produces:
  - `images` manifest: `Record<ImageName, { width: number; height: number; widths: number[]; source: string; licence: string; status: 'placeholder' | 'final' }>`
  - `type ImageName = 'circle-table' | 'event-concert' | 'event-football' | 'event-festival'`
  - `Picture({ name, alt, sizes, priority = false, className }: { name: ImageName; alt: string; sizes: string; priority?: boolean; className?: string })`
    - Renders `<picture>` with an AVIF and a WebP `srcset` from `public/images/{name}-{w}.{avif|webp}`.
    - The `<img>` carries `width`/`height` from the manifest, `loading={priority ? 'eager' : 'lazy'}` and `decoding="async"`.
  - `node scripts/build-images.mjs` reads `assets-src/images/{name}.{jpg,png}` and writes widths `[480, 960, 1440]` (only those ≤ the original) as AVIF (quality 55) and WebP (quality 72).

**Sourcing:**
- **`circle-table`:** one flat, warm, people-centred illustration of a group around a table. The licence must allow commercial use and recolouring. Check the licence on the source's own page before downloading. Recolour accents to `green-300`/`green-500`.
- **Event photos:** three from unsplash.com (search "Kigali concert", "football fans Africa", "festival crowd Africa"). Prefer crowds and scenes without identifiable faces.
- Every file is a placeholder.
- Record each one in `docs/assets.md` and the manifest: source URL, licence name, `status: 'placeholder'`.

- [ ] **Step 1: Write the failing test.**
  - Every manifest entry has a `source` starting with `https://`, a non-empty `licence` and a valid `status`.
  - For every `w` in `widths`, both `public/images/${name}-${w}.avif` and `.webp` exist.
  - `docs/assets.md` mentions every `ImageName`.
- [ ] **Step 2: Run it and see it fail.** Expected: FAIL.
- [ ] **Step 3: Source the images, write the script, run it, and write `Picture`.**
- [ ] **Step 4: Run it and see it pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(images): AVIF/WebP pipeline, Picture component and licensed placeholder imagery`.

### Task 10: Circles and Invest sections

**Files:**
- Create: `src/components/sections/{Circles,Invest}.tsx`, `src/components/mockups/Portfolio.tsx`
- Modify: `page.tsx`; `messages/*.json` (`circles.*`, `invest.*`, `mockups.portfolio.*`)
- Test: `tests/e2e/sections-a.spec.ts`

**Interfaces:**
- Consumes: `Section`, `TwoToneHeading reveal`, `Eyebrow`, `Picture name="circle-table"`, `PhoneFrame`, `ExampleTag`, `formatRwf`.

**Content:**
- **Circles:**
  - The plan's two-tone headline.
  - An `<ol>` of the 3 steps, wrapped in `data-reveal-batch`.
  - The trust line "Everyone's money stays in their own name. No one holds the pot."
  - The illustration, with alt text from `circles.illustrationAlt`.
- **Invest:**
  - The plan's headline, three points, and the `Portfolio` mockup inside a `PhoneFrame`.
  - The `Portfolio` has a visible `ExampleTag` and rows for BK Group, MTN Rwanda and Bralirwa (names as text) with illustrative holdings, values and changes.
  - Every change is rendered as a sign (`+`/`−`) plus a Phosphor `ArrowUpRight`/`ArrowDownRight`, never colour alone.
  - The footnote, verbatim.

- [ ] **Step 1: Write the failing tests.**
  - `#circles` has an `h2` with the plan text, an `ol > li` count of 3, the exact trust line, and an `img` with a non-empty alt.
  - `#invest` has the exact footnote text and a visible "Example" text.
  - Its sr-only description starts with "Example portfolio".
  - It contains "BK Group", "MTN Rwanda" and "Bralirwa".
  - Every `[data-change]` text matches `/^[+−]/` and contains an `svg`.
  - There's no `img` in `#invest`.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement both sections.**
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat: Circles and Invest sections with example-tagged portfolio`.

### Task 11: Save and Go out sections

**Files:**
- Create: `src/components/sections/{Save,GoOut}.tsx`, `src/components/mockups/{EventRow,SplitSheet}.tsx`
- Modify: `page.tsx`; `messages/*.json` (`save.*`, `goOut.*`, `mockups.events.*`)
- Test: `tests/e2e/sections-b.spec.ts`

**Interfaces:**
- Consumes: `Section`, `TwoToneHeading reveal`, `Gate claim="fundPartner"`, `Picture`, `SaveGoal` (reused, larger), `formatRwf`.
- Produces: `SplitSheet` with four friends' shares, each row carrying `data-moment="split"`.

**Content:**
- **Save:**
  - Headline "Savings that work while you sleep." with the fixed grey line.
  - The plan's "professionally managed fund" variant lives in `<Gate claim="fundPartner">`.
  - Three points. No return figures.
- **Go out:**
  - "Kigali, booked." / "Concerts, matches and festivals, with tickets you can split."
  - `EventRow` holds three generic placeholder events using the event photos. It's a horizontal scroller: `role="region" aria-label tabIndex={0}`, `scroll-snap-type: x mandatory`, visible scrollbar on desktop, and it moves with the arrow keys natively.
  - The `SplitSheet`.
  - The point "Save for the big show before tickets drop."

- [ ] **Step 1: Write the failing tests.**
  - `#save` contains the exact grey line, doesn't contain "professionally managed fund", and doesn't match `/\d+(\.\d+)?\s?%/`.
  - `#go-out` has the headline.
  - The scroller is focusable; after focusing it and pressing ArrowRight three times, `scrollLeft > 0` on mobile.
  - `getComputedStyle(scroller).scrollSnapType` contains `x`.
  - The split sheet shows four rows.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement both sections.**
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat: Save and Go out sections with gated fund wording and keyboard-scrollable events`.

### Task 12: How it works, Security, Social proof

**Files:**
- Create: `src/components/sections/{HowItWorks,Security,SocialProof}.tsx`
- Modify: `page.tsx`; `messages/*.json`
- Test: `tests/unit/security-cards.test.tsx`, `tests/e2e/sections-c.spec.ts`

**Interfaces:**
- Consumes: `Gate`, `claims`, `Card`, `Eyebrow`.
- Produces:
  - `type SecurityItem = { key: 'yourName' | 'licensed' | 'dataInRwanda' | 'locked'; title: string; body: string; claim?: ClaimKey }`
  - `SecurityCards({ items, flags }: { items: SecurityItem[]; flags: ClaimFlags })`: a pure server component. An item with a `claim` renders only when `flags[claim]` is true. `licensed` → `licensedPartners`, `dataInRwanda` → `dataInRwanda`.

**Content:**
- `yourName` and `locked` are worded as "Lynk is designed so…".
- `SocialProof` is wrapped entirely in `<Gate claim="socialProof">`.

- [ ] **Step 1: Write the failing tests.**
  - Unit: `SecurityCards` renders 2 `article`s with v1 flags and 4 with every flag true.
  - End-to-end:
    - `#how-it-works` has 3 numbered steps;
    - `#security` has exactly 2 cards, titled "Your money, your name" and "Locked to you";
    - the page text doesn't match `/licensed by BNR|Data stays in Rwanda/`;
    - `#social-proof` has count 0.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the three sections.**
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat: How it works, claims-gated Security and hidden Social proof`.

### Task 13: FAQ, Final CTA, Footer

**Files:**
- Create: `src/components/sections/{Faq,FinalCta,Footer}.tsx`
- Modify: `page.tsx`; `[locale]/layout.tsx` (Footer); `globals.css` (`details` animation via `interpolate-size: allow-keywords` and `::details-content` transitions, 250 ms, inside `@media (prefers-reduced-motion: no-preference)`); `messages/*.json`
- Test: `tests/e2e/sections-d.spec.ts`

**Interfaces:**
- Consumes: `WaitlistForm source="final" tone="dark" mode={waitlistMode()}`, `Section tone="dark"`, `TwoToneHeading tone="dark"` (lead in white), `Logo variant="onDark"`, `LanguageSwitch`, `site`.
- Produces: `faq.items` in the messages as an array of `{ q, a, known }`. Task 16's JSON-LD reads it with `t.raw('items')`.

**Content:**
- **FAQ:** seven `<details>`, in the plan's order.
  - "Who holds my money?" uses the fixed answer.
  - Cost, launch date and minimum to start answer "We'll share this before launch." with `known: false`.
  - "Is Lynk a bank?", "What is a circle?" and "Which languages?" are answered from the plan with `known: true`.
- **Final CTA** (`#join`, tone `dark`):
  - "Bring your circle." with the fixed grey line in `green-200`;
  - `green-400` accents;
  - the final form.
- **Footer** (`darker`):
  - Columns:
    - Product: the section anchors;
    - Company: `mailto:` contact and careers;
    - Legal: Privacy, Terms;
    - Contact.
  - Social links from `site.social`.
  - Every footer link is `inline-flex min-h-11 min-w-11 items-center`, so it meets the 44 px target.
  - A `LanguageSwitch`.
  - The fixed disclaimer.
  - The credits line, including `Satoshi © Indian Type Foundry`.
  - The copyright, with `site.legalName`.

- [ ] **Step 1: Write the failing tests.**
  - `#faq details` count is 7.
  - Clicking the first summary twice leaves `open === false`.
  - The "Who holds my money?" answer equals the fixed text.
  - Three answers equal "We'll share this before launch."
  - `#join` has background `rgb(14, 63, 43)` and contains `#waitlist-final`.
  - The footer contains the exact disclaimer, doesn't contain "provided by licensed partners", and contains "Indian Type Foundry".
  - The Privacy and Terms links return 200.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the three sections.**
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat: FAQ with pre-launch answers, green final CTA and honest footer`.

### Task 14: Motion (GSAP, lazy)

**Files:**
- Create: `src/components/motion/MotionRoot.tsx` (client), `src/lib/motion/init.ts`, `scripts/check-budget.mjs`
- Modify: `[locale]/layout.tsx` (render `<MotionRoot />` at the end of body); sections (confirm every section `h2` uses `reveal`, the card grids use `data-reveal-batch`, and standalone blocks use `data-reveal="fade"`); `globals.css` (`section { scroll-margin-top: calc(var(--nav-h) + 16px) }`, with `--nav-h` at 64 px on desktop and 56 px on mobile)
- Test: `tests/e2e/motion.spec.ts`; `npm run check:budget`

**Interfaces:**
- Consumes: the data attributes listed in the file map.
- Produces:
  - `initMotion(root: ParentNode = document): () => void`.
    - It registers `ScrollTrigger` and `SplitText`.
    - Inside `gsap.matchMedia()` with `'(prefers-reduced-motion: no-preference)'` it sets up the following:
      - **Headlines:** `SplitText.create(h2, { type: 'lines,words', mask: 'lines', aria: 'auto', autoSplit: true, wordsClass: 'reveal-word', onSplit: self => gsap.from(self.words, { yPercent: 100, autoAlpha: 0, duration: 0.5, ease: 'power1.out', stagger: 0.015, scrollTrigger: { trigger: h2, start: 'top 60%', once: true } }) })`.
      - **Fades:** `[data-reveal="fade"]` gets `gsap.from(el, { y: 16, autoAlpha: 0, duration: 0.4, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 60%', once: true } })`.
      - **Batches:** `ScrollTrigger.batch('[data-reveal-batch] > *', { start: 'top 60%', once: true, onEnter: els => gsap.from(els, { y: 16, autoAlpha: 0, duration: 0.4, ease: 'power1.out', stagger: 0.06 }) })`.
      - **Moments:** `goal` animates `scaleX` from 0 to its inline `--goal` value; `ring` animates `strokeDashoffset` from 1 to `1 - var(--progress)`; `split` animates `autoAlpha`/`y: 8` with stagger 0.12. Each plays once on enter, with no repeats.
    - It sets `document.documentElement.dataset.motion` to `'ready'`, or `'reduced'` when the media query fails.
    - It returns the `matchMedia` revert.
  - `MotionRoot` waits for `requestIdleCallback` (timeout 1500 ms, with a `setTimeout(…, 200)` fallback), then `await import('@/lib/motion/init')`, and calls `initMotion` in a `useEffect`, cleaning up on unmount.
  - `scripts/check-budget.mjs`:
    - reads `out/en/index.html`;
    - collects every `<script src>` and `modulepreload` link;
    - sums the gzip sizes of those files from `out/`;
    - fails if the total is > 153600 bytes or if any of them contains `GreenSock` or `ScrollTrigger`.
    - Added as the `check:budget` script.

- [ ] **Step 1: Write the failing tests** in `tests/e2e/motion.spec.ts`.
  - **Normal:**
    - wait for `html[data-motion="ready"]`;
    - `#circles h2 .reveal-word` count > 1, and the first word's opacity is `'0'` before scrolling;
    - after `#circles h2` is scrolled to the viewport's centre, within 1500 ms every `.reveal-word` has opacity `'1'`;
    - the `h2`'s accessible name is still the full sentence;
    - `h1 .reveal-word` count is 0.
  - **Reduced motion** (`reducedMotion: 'reduce'`):
    - `html[data-motion="reduced"]`;
    - `.reveal-word` count is 0;
    - every `section h2` has opacity `'1'`.
  - **JavaScript disabled:** every `section h2` and `[data-reveal-batch] > *` is visible.
  - **Deep link** (Review Focus 4): `/rw/#faq`:
    - within 1500 ms, the `#faq h2` words all have opacity `'1'`;
    - `#faq h2`'s top edge ≥ the bottom edge of `#site-nav`.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement `init.ts`, `MotionRoot`, the scroll margin and `check-budget.mjs`.**
- [ ] **Step 4: Run them and see them pass.** `npm run test:e2e -- motion && npm run build && npm run check:budget`. Expected: PASS, with the script printing a total under 150 KB and "gsap not in initial chunks".
- [ ] **Step 5: Commit.** `feat(motion): lazy GSAP with Thepeer word reveals, batched fades and reduced-motion fallback`.

### Task 15: Kinyarwanda and French drafts, language suggestion

**Files:**
- Create: `src/components/i18n/LanguageSuggest.tsx` (client), `scripts/translation-review.mjs`, `docs/translation-review.md` (generated)
- Modify: `messages/rw.json`, `messages/fr.json` (the full drafts); `[locale]/layout.tsx`
- Test: `tests/unit/messages.test.ts` (extend), `tests/e2e/language.spec.ts`

**Interfaces:**
- Produces:
  - `LanguageSuggest({ locale })`. It reads `navigator.languages`, takes the first entry whose base is `rw` or `fr`, and shows a dismissible banner offering `/${match}/${location.hash}` when that differs from `locale` and `localStorage['lynk.langSuggest.dismissed'] !== '1'`.
    - Dismissing sets the key; so does following the link.
    - It's a `role="region"` with an `aria-label`, and its close button has an accessible name.
  - `node scripts/translation-review.mjs` writes a Markdown table (`key | en | rw | fr`) to `docs/translation-review.md`, for Daniel's single review pass.

**Translation rules:**
- Everything in `rw` and `fr` is drafted in full.
- Brand and product names stay as they are (Lynk, MoMo, Airtel Money, BK Group, MTN Rwanda, Bralirwa).
- The claims rules apply in every language.
- Amounts always go through `formatRwf`.

- [ ] **Step 1: Write the failing tests.**
  - Unit (extended): for `rw` and `fr`, at least 95% of values differ from `en`. Excluded: keys ending `.known` (booleans), and an allow-list of brand-only keys (names such as "Lynk", "BK Group", "MoMo").
  - Unit: no value matches `/TODO|TBD|\[\[/`.
  - End-to-end, in a context with `locale: 'rw-RW'` visiting `/en/`:
    - the banner is visible and links to `/rw/`;
    - dismissing it and reloading → no banner;
    - visiting `/fr/` afterwards → still no banner.
  - End-to-end, mobile (Review Focus 5):
    - scroll to `#go-out`, open the menu, choose "Ikinyarwanda";
    - the URL is `/rw/#go-out` and `#go-out` is in the viewport.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Write the RW and FR drafts, the banner and the review script.** Run the script.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(i18n): full rw/fr drafts for review and browser-language suggestion`.

### Task 16: SEO, structured data, Open Graph images

**Files:**
- Create: `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` (both with `export const dynamic = 'force-static'`), `src/app/[locale]/og/page.tsx` (metadata `robots: { index: false }`), `scripts/build-og.mjs`, `public/og/{en,rw,fr}.png`
- Modify: `[locale]/layout.tsx` (`generateMetadata`); `[locale]/page.tsx` (JSON-LD `<script type="application/ld+json">`)
- Test: `tests/unit/seo.test.ts`, `tests/e2e/seo.spec.ts`

**Interfaces:**
- Consumes: `site`, `routing`, `faq.items`.
- Produces:
  - `buildAlternates(locale: Locale, path = '/'): { canonical: string; languages: Record<'en'|'rw'|'fr'|'x-default', string> }`
    - URLs are `${site.url}/${l}${path}` with trailing slashes; `x-default` → `en`.
  - `faqJsonLd(items: { q: string; a: string; known: boolean }[]): object` returns a FAQPage containing only the `known` items.
  - `organizationJsonLd(): object` builds an Organization from `site`.
  - `generateMetadata` returns, per locale:
    - `title` and `description` from `meta.*`;
    - `alternates` from `buildAlternates`;
    - Open Graph and Twitter cards with `images: [`${site.url}/og/${locale}.png`]` at 1200×630.
  - `/[locale]/og/` renders a 1200×630 card with the logo, the H1 and the dot grid.
  - `node scripts/build-og.mjs` serves `out/`, screenshots `/{l}/og/` with Playwright at 1200×630, and writes `public/og/{l}.png`. Commit the outputs and rebuild.

- [ ] **Step 1: Write the failing tests.**
  - Unit:
    - `faqJsonLd` with one `known: false` item omits it;
    - `buildAlternates('rw').languages['x-default'] === 'https://lynk.example/en/'`.
  - End-to-end, for each locale:
    - title and description are non-empty and differ between locales;
    - `link[rel=alternate][hreflang]` covers `en`, `rw`, `fr` and `x-default`;
    - `meta[property="og:image"]` ends with `/og/${l}.png`;
    - the JSON-LD parses, includes the types `Organization` and `FAQPage`, and its FAQ doesn't contain "We'll share this before launch";
    - `/sitemap.xml` lists the 3 locale home pages and the privacy pages, and contains no `/og/`;
    - `/robots.txt` contains `Sitemap:`;
    - `/en/og/` has `meta[name=robots][content*=noindex]`.
- [ ] **Step 2: Run them and see them fail.** Expected: FAIL.
- [ ] **Step 3: Implement the SEO helpers, metadata routes, OG page and script.** Generate the images.
- [ ] **Step 4: Run them and see them pass.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(seo): per-locale metadata, hreflang, JSON-LD, sitemap and OG images`.

### Task 17: Responsive, accessibility and performance gate

**Files:**
- Create: `tests/e2e/responsive.spec.ts`, `tests/e2e/a11y.spec.ts`, `scripts/lighthouse.mjs`, `README.md`
- Modify: whatever these checks expose.

**Interfaces:**
- Consumes: everything above.
- Produces:
  - `README.md` with the commands (`dev`, `build`, `serve`, `test`, `test:e2e`, `check:budget`, `images`, `og`, `lighthouse`), the environment variables (`NEXT_PUBLIC_WAITLIST_ENDPOINT`, `LYNK_PREVIEW`, `NEXT_PUBLIC_ANALYTICS_SRC`), and the §17 launch-blocker checklist.
  - `scripts/lighthouse.mjs` runs `npx lighthouse http://localhost:4173/en/ --form-factor=mobile --screenEmulation.mobile --throttling-method=simulate --output=json --quiet --chrome-flags="--headless"`. It fails unless LCP < 2500, CLS < 0.05 and `total-byte-weight` < 1,000,000.

- [ ] **Step 1: Write the gate tests.**
  - `responsive.spec.ts` (Review Focus 3), for each locale × widths `[360, 390, 412, 768, 1024, 1280, 1440, 1920]`:
    - `document.documentElement.scrollWidth <= innerWidth`;
    - every `h1, h2, h3, button, a.btn, [data-chip]` has `scrollWidth <= clientWidth + 1`.
  - At 390 px, every one of the following has a bounding box ≥ 44 × 44:
    - every `button`, `summary` and text `input`;
    - the `label` wrapping each checkbox;
    - every `a` not inside a `p` or `label`. Links inside sentences are exempt, as WCAG allows.
  - At 844×390 landscape, after `focusWaitlist()`, the phone input's top edge > the bottom edge of `#site-nav`.
  - `a11y.spec.ts`: for each locale at 390 and 1440, `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()` reports zero violations with impact `serious` or `critical`.
- [ ] **Step 2: Run them, and fix what fails at its source.** Don't loosen a threshold. `npm run test:e2e -- responsive a11y`.
- [ ] **Step 3: Run the performance gate.** `npm run build && npm run check:budget && (npm run serve & sleep 2; node scripts/lighthouse.mjs)`. Expected: PASS, with LCP < 2500 ms, CLS < 0.05 and bytes < 1 MB.
- [ ] **Step 4: Do the manual pass and record it in the README.**
  - Keyboard-only through the whole page in `rw`.
  - A VoiceOver spot check of the hero, the form errors and success, and the mobile menu.
  - Visual checks at 360 and 1920 px.
- [ ] **Step 5: Run the full suite.** `npm run lint && npm run typecheck && npm test && npm run test:e2e`. Expected: all pass.
- [ ] **Step 6: Commit.** `test: responsive, accessibility and performance gates; README with launch checklist`.
