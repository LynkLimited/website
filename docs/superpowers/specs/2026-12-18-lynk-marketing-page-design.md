# Lynk marketing page — design

Date: 2026-12-18 · Owner: Daniel · Status: **approved by Daniel, 18 Dec 2026** (including the calls in §16)

Source plan (decisions, copy, colours, claims): [`2026-12-18-lynk-marketing-plan.md`](2026-12-18-lynk-marketing-plan.md).
Everything in that plan stands unless this document says otherwise. Each change is marked **(Daniel)** if he decided it, or **(call)** if the designer chose it and Daniel can overrule it.

Reference captures from 18 Dec 2026 (screenshots, motion probes) are in the session scratchpad. They are not in the repo. The measured values that matter are copied below.

---

## 1. Intent

Lynk hasn't launched. This page has one job: **get young Rwandans (18–35, Kigali first) onto the waitlist with their phone number.** Most visitors come from WhatsApp, Instagram and X links, on mid-range Android phones over 4G. Every section exists to earn that one click, and the page must never claim anything that isn't signed and true today.

**Success** is a high rate of completed waitlist submissions per visit, measured with the analytics events in §11. It must be reached without breaking the claims rules or the performance and accessibility bars.

## 2. Goals, non-goals, anti-goals

**Goals**
- The 13 sections of the plan, in English, Kinyarwanda and French.
- **Layout, navigation and page texture modelled on Bachs** (Daniel). **Motion modelled on Thepeer** (Daniel). **Animation built with GSAP** (Daniel).
- **Highly responsive** (Daniel). The layout must hold from 360 px phones to 1920 px+ desktops, and interactions must feel instant on mid-range Android.
- **Accessible** (Daniel): WCAG 2.2 AA throughout, including motion.

**Non-goals (v1)**
- The waitlist backend: storage, SMS confirmation, rate limiting, server-side bot checks, Rwanda hosting. That is a separate project (Daniel, option A). This site only collects, validates and posts.
- A CMS, a blog, extra pages beyond the legal stubs, a dark-mode toggle (see §5).

**Anti-goals (a failure even if everything "works")**
- Any claim from the plan's "not yet" or "needs permission" rows appearing on the page.
- Invented testimonials, numbers or partner logos. (Exception, §19: the MTN MoMo and Airtel Money payment marks, by Daniel's decision, pending written permission.)
- Content that stays invisible without JavaScript, with reduced motion, or when an animation fails.
- Layout shift caused by fonts or animations.
- Copying Bachs' or Thepeer's copy, logos, illustrations, photos or code. We reuse their structure and motion *patterns* only.

## 3. Constraints

- **Static export.** `output: 'export'` with next-intl. Measured from the next-intl docs:
  - every URL carries a locale prefix (`/en`, `/rw`, `/fr`);
  - the server can't pick a language for the visitor;
  - `/` is a static redirect to the default locale;
  - every page needs `generateStaticParams` and `setRequestLocale`.
- **Personal data.** Phone numbers never touch the static host. The form posts to `NEXT_PUBLIC_WAITLIST_ENDPOINT`, and the analytics events never include the number.
- **Claims gating.** See §10. Gated content is switched on and off from a single config file.
- **Performance.**
  - Largest content visible in under 2.5 s on a mid-range Android phone over 4G.
  - First load under 1 MB.
  - Interaction to Next Paint (INP) under 200 ms.
  - Cumulative layout shift (CLS) under 0.05.
  - JavaScript budget **(call)**: no more than 150 KB gzipped on first load, **not counting GSAP**. GSAP is loaded with a dynamic `import()` after first paint, so it never blocks the hero.
    - GSAP 3.15 core, ScrollTrigger and SplitText together are about 50 KB gzipped (core 28.5, ScrollTrigger 18.0, SplitText 3.7; measured by the reviewer).
    - The framework baseline is about 100 KB. This figure is from memory and will be re-measured at build.
- **Font licence.** Satoshi is under the ITF Free Font License. The licence embedded in the font says to credit ITF in design and production credits, which goes in the footer credits line. Self-host the woff2 files (about 25 KB per weight); they're small enough that subsetting isn't needed. Confirm the full terms at fontshare.com/terms before launch.
- **Name check.** Searching Rwanda's trademark register for "Lynk" belongs to the business, not this build. Flagged in the plan.

## 4. Approaches considered

| | Approach | Trade-off | Outcome |
|---|---|---|---|
| 1 | CSS transitions + one small IntersectionObserver script, with hand-written line splitting | Lightest JavaScript. Smoothness and splitting edge cases are on us | Not chosen |
| 2 | Motion (formerly Framer Motion) | Declarative, but turns most sections into client components and adds weight | Not chosen |
| 3 | **GSAP + ScrollTrigger + SplitText** (Thepeer's own stack) | Robust responsive line and word splitting with built-in accessibility handling; smooth playback; more JavaScript and imperative code | **Chosen (Daniel)**: "use GSAP for smoother animation" |

**(call)** GSAP handles all page motion. Hover and press feedback stay in CSS. The Motion library is not added: two animation libraries would double the weight for no visible gain. (Daniel wrote "2 and 3"; this reads it as "of 2 and 3, GSAP".)

## 5. Visual system

### Colour
The plan's tokens are used verbatim, and every value was re-verified on 18 Dec:
- All 25 HSL values convert to the stated hex.
- All contrast claims hold. Green-700 on white is 5.17:1; the 4.95 in the plan is its value on `bg`.

Extra pairs checked for this design:

| Pair | Ratio |
|---|---|
| muted on surface | 4.84 |
| green-700 on surface | 4.66 |
| green-950 on green-600 (button hover) | 4.56 |
| white on green-900 | 11.9 |
| green-400 on green-900 | 6.02 |
| d-muted on d-surface | 7.48 |

All pass AA.

Tailwind v4 implementation:
- Tokens stay as bare HSL channels in `:root`, exactly as the plan writes them.
- An `@theme inline` block exposes them as utilities, e.g. `--color-green-500: hsl(var(--green-500))`, `--color-ink: hsl(var(--ink))`.
- The token names deliberately replace Tailwind's default `green-*` scale.
- Opacity modifiers (`bg-green-500/12`) work through Tailwind's colour mixing.
- The dark tokens and a `@custom-variant dark` on `[data-theme=dark]` are defined but **(call)** not shipped in v1. The page is light, with green-900/green-950 sections as the dark moments.

### Typography — **Satoshi only (Daniel: "use Thepeer's font")**
- Thepeer's headline face, ThepeerSans, is proprietary and can't be used. Satoshi is the Thepeer font we're allowed to use.
- **(call)** Satoshi replaces both the plan's Satoshi headlines and its Inter body text: weights 400 for body, 500 for headlines and UI, 700 for small emphasis. Inter is dropped.
- Coverage was checked on the Satoshi 2.000 file: every French accent and guillemet is present, Kinyarwanda needs only basic Latin, and tabular figures (`tnum`) are available. Use them for every money amount. The only missing glyph is ₣; write amounts as "RWF" or "Frw".
- Loaded with `next/font/local`, preloaded, with a size-adjusted fallback so the first paint never shifts. *Verify the `next/font/local` options against current Next docs at build time.*
- **Fluid type scale (call)** for "highly responsive". The plan's mobile and desktop sizes are the two ends of a `clamp()` between 360 px and 1280 px viewports:

| Style | Size (360 → 1280 px) | Line height | Letter spacing |
|---|---|---|---|
| Hero | 44 → 72 | 1.05 → 1.02 | −0.04em |
| Section headline | 32 → 48 | 1.12 → 1.08 | −0.03em |
| Card title | 20 → 24 | 1.3 → 1.25 | −0.01em |
| Body | 16 → 18 | 1.55 | 0 |
| Small | 13 → 14 | 1.45 | 0 |

- Headings use `text-wrap: balance` and body uses `pretty`. Kinyarwanda strings run 20–40% longer than English, so headline containers must never clip; with `hyphens: auto` they'd break badly, so use `overflow-wrap: anywhere` instead.

### Page texture and layout — Bachs (Daniel)
- **Background:** `bg` (#f9fbfa), with a **faint dot grid** in the hero only: CSS `radial-gradient` dots, 1 px every 24 px, in `line` at about 60%, faded out with a radial mask. Bachs draws theirs on canvas; CSS is cheaper.
- **Rail:** 1200 px content, 12 columns, 24 px gutters (plan). Side padding is `clamp(20px, 4vw, 48px)`, which is Bachs' measured value.
- **Rule lines:** 1 px vertical lines in `line` mark both rail edges through the whole page from 1024 px up. **Full-width horizontal hairlines** separate sections and cross the vertical rules, forming Bachs' signature "+" junctions. Hidden below 1024 px.
- **Section rhythm:** 128 px top and bottom padding on desktop, 80 px on mobile (plan), fluid in between.
- **Surfaces:**
  - White cards on `bg`, with a 1 px `line` border.
  - Tinted sections in `green-50`.
  - Dark sections in `green-900` (final CTA) and `green-950` (footer).
- **Two-tone headlines** on every section headline: first phrase in `ink`, continuation in `muted`.
- **Eyebrow labels** (Bachs' "Security and compliance" pattern): a small icon plus a 14 px medium label above a section headline.
- **Card corner chip** (Bachs): a ↗ arrow in a 28 px `green-50` square, top-right of each bento card, linking to that product's section.
- **Radii:** the plan's 8 / 12 / 32 px are kept **(call)**. Bachs is tighter (3–6 px); that's a one-token change if Daniel wants more Bachs.

### Icons — Phosphor (call)
- `@phosphor-icons/react`, imported from `@phosphor-icons/react/ssr` so server components ship no icon JavaScript.
- **Regular** weight for UI. **Duotone**, tinted with green, for feature and eyebrow icons, used no more than once per region (plan's colour rule).
- Why Phosphor: its rounded geometric strokes match Satoshi, and it ships a server-component entry point.
- Decorative icons get `aria-hidden`. Icon-only buttons carry an accessible name.

### Imagery
- **Logo (call):** redraw `lynk-logo.png` from the prototype as SVG, with a light-background version (dark wordmark, green-500 mark) and a dark version (white wordmark, mint/green-400 mark). It's a stand-in until the designer's source files exist.
  - Why: the PNG has a white-only wordmark with a halo, and its mint is 1.4:1 on white, so it can't sit in the light nav.
  - The logo's mint (hsl 155 86% 67%) and forest (hsl 162 69% 14%) share the plan's hue, so the brand stays consistent.
  - The L-stroke of the mark becomes the hero's **route-line** path.
- **People (Daniel: source them):** sourced placeholders until the commissioned Rwandan illustrations from the plan exist.
  - **Illustrations:** flat, warm, people-centred, from sources whose licence allows commercial use and recolouring to the Lynk palette.
  - **Photos:** Unsplash, showing Kigali places and young Rwandans. The Unsplash licence allows commercial use but doesn't guarantee model releases, so identifiable people are placeholders only. Per the plan, they're replaced or cleared before launch.
  - Every asset is recorded in `docs/assets.md` with its source URL, licence and "placeholder / final" status.
- **Product UI:** built as HTML/CSS "mockup" components in the new palette, never as images. They're new designs, because the prototype screens use the old palette and the old scope.
  - They translate with the page.
  - Amounts use `Intl.NumberFormat(locale, { style: 'currency', currency: 'RWF' })` with tabular figures.
  - They're `aria-hidden` with a one-sentence text description beside them, because they illustrate rather than inform.
- Images are AVIF/WebP with explicit `width`/`height` and `sizes`. With static export there's no image optimiser at runtime, so images are pre-generated at build. *Pick the static-export image approach at build time; verify against current Next docs.*

## 6. Navigation — Bachs layout, Thepeer motion

**Desktop (≥ 1024 px)**
- 64 px tall: logo on the left, links in the centre, controls on the right.
- Links: Save, Invest, Go out, Circles, Security. In-page anchors, 14 px, weight 500, 7 × 12 px padding, 8 px radius.
- Link hover (Bachs): text goes `body` → `ink`, background `ink/4%`.
- The current section's link is marked with `aria-current="true"` as you scroll.
- Right side:
  - Language switch: a globe icon plus a code (`EN`). It opens a menu with English / Ikinyarwanda / Français, each written in its own language, with full keyboard support. It links to the same anchor on the other locale.
  - **Join the waitlist**: primary button, 40 px tall in the nav.

**Scroll states**
- At the top it's transparent with no border.
- Past 8 px of scroll (Bachs, measured):
  - background `bg/72%`;
  - `backdrop-filter: blur(18px) saturate(1.8)`;
  - 1 px bottom border in `line`;
  - transition 300 ms.
- **(call)** Thepeer's hide-on-scroll, as measured:
  - Scrolling down past the hero slides the nav up (`translateY(-100%)`, 250 ms, `cubic-bezier(.455,.03,.515,.955)`); scrolling up brings it back.
  - It never hides while focus is inside it or the menu is open.
  - With reduced motion, the state changes instantly.

**Mobile (< 1024 px)**
- 56 px tall: logo, a compact **Join** button, and a menu button. The menu button uses two lines that morph into an X, like Bachs.
- The menu is a full-screen sheet:
  - large 22 px links (Bachs' mobile sizing), the language switch, and a full-width primary button;
  - focus is trapped inside, and the page behind doesn't scroll;
  - Esc closes it and focus returns to the menu button;
  - `aria-expanded` and `aria-controls` are set on the button.

**Everywhere**
- A "Skip to content" link comes first.
- **(call)** Every "Join the waitlist" button outside a form scrolls to the hero form and focuses the phone input. If the hero form is already filled in, it goes to the final-CTA form instead.

## 7. Sections (plan order, plus layout decisions)

The copy is the plan's, in English. Mockups are built as in §5.

1. **Nav**: §6.
2. **Hero**
   - Left column:
     - the announcement pill (Bachs style: label, divider, "Learn more →" optional);
     - the two-tone H1, then the supporting line;
     - the **waitlist form** (§8);
     - beneath it, the "Pay with MoMo and Airtel Money" text line.
   - Right column (superseded by §19: a photo replaces the phone mockup): a phone frame (32 px radius) showing the home-screen mockup (wallet, a circle card, an upcoming event). The **route line**, an SVG path from the logo's L-stroke in `green-400`/`green-500`, runs behind it.
   - Background: the dot grid.
   - Below 1024 px the columns stack: text, form, then phone. The phone is capped at 70% width so the form stays above the fold at 390 × 844.
3. **Bento (Bachs grid).** Five cards: Save (wide) + Invest in row 1; Go out, Circles, Pay in row 2.
   - Columns: 1 below 640 px, 2 from 640 px, the 2 + 3 Bachs layout from 1024 px.
   - Each card has its title top-left, the corner chip, and a mockup below.
   - Cards use **container queries**, so each mockup adapts to its card's width, not the viewport.
4. **Circles**: two-tone headline, three numbered steps, the trust line, and an illustration placeholder (people around a table).
5. **Invest** (mockup superseded by §19: a photo replaces it): the full portfolio mockup from the plan (Daniel): BK Group, MTN Rwanda and Bralirwa, company names as text with no logos, showing holdings, values and change. Plus the three points and the risk footnote.
   - **(call)** All mockup figures are illustrative, not market data, and the mockup carries a visible **"Example"** tag.
   - Gains are marked with a sign and an arrow, never colour alone.
6. **Save**: goal and auto-save mockup, three points. **No return figures.**
   - The grey continuation becomes **"Automatic saving, daily, weekly or monthly."** (Daniel).
   - "Into a professionally managed fund" comes back only when the `fundPartner` flag is true.
7. **Go out**: a horizontal row of event cards (placeholder events, clearly generic) and a split-payment sheet with four friends. On mobile the row scrolls horizontally with snap points, keyboard-scrollable, with no hidden-overflow traps.
8. **How it works**: three numbered step cards in one row, stacking on mobile.
9. **Security**: Bachs-style card grid, gated per §10.
10. **Social proof**: **hidden in v1 (call)**, because there are no real testers' quotes or counts yet. It switches on from the claims config once real, consented content exists.
11. **FAQ**: native `<details>`/`<summary>`. Opening animates with CSS `interpolate-size` / `::details-content` where supported, and is instant elsewhere. No JavaScript. Items close again, fixing Thepeer's bug. The FAQ copy is drafted from the plan's questions and must stay within the claims rules (Daniel: draft the answers):
    - **Who holds my money?** "At launch, licensed partners will hold your money, never Lynk. We'll name them here once agreements are signed." (Daniel)
    - **What does it cost / when do you launch / how much do I need to start?** "We'll share this before launch." These are business facts Daniel doesn't have yet. **They're left out of the FAQPage structured data** until they have real answers.
    - **Is Lynk a bank / what is a circle / which languages?** Answered from the plan.
12. **Final CTA**: a `green-900` section with `green-400` accents, the two-tone headline in white and `green-200`, and the second waitlist form.
    - The grey line becomes **"Join the waitlist and be first in when we launch."** (Daniel). There's no referral programme, so the "you and three friends" promise is dropped.
13. **Footer** (`green-950`):
    - columns: Product (section anchors), Company (Contact email, Careers as a mailto link **(call)**; no invented pages), Legal (Privacy, Terms), Contact; social links; the language switch;
    - the disclaimer, **without the licensed-partners sentence** (Daniel: skip that copy). **(call)** The two sentences that are true today stay, translated: "Lynk is a technology company, not a bank. Investments can go down as well as up."
    - a credits line that includes Satoshi © Indian Type Foundry (licence).
    - Legal links:
      - `/[locale]/privacy` is a **drafted privacy notice** (Daniel), marked for legal review. It covers: what's collected (phone number, consent, language, time of sign-up), why (to tell you when Lynk launches), where it's stored (by the waitlist service, in Rwanda, per the plan), how long it's kept, and how to be removed.
      - `/[locale]/terms` is a "Coming before launch" stub **(call)**.

## 8. Waitlist form (site only)

**Fields**
- `+250` shown as a fixed, non-editable prefix, followed by a 9-digit national number. Validation: digits only, exactly 9, starting with `7`. Spaces are allowed while typing and stripped before checking.
- Input attributes: `inputmode="numeric"`, `autocomplete="tel-national"`, `type="tel"`.
- A required consent checkbox. The drafted wording (Daniel) is **"Text me about Lynk's launch. I agree to the privacy notice."**, with "privacy notice" linking to `/[locale]/privacy`. It's marked for legal review.
- **No referral code field** (Daniel). There's no referral programme in v1, so the plan's optional referral code and the `?ref=` pre-fill are dropped. Traffic sources are still tracked through analytics (UTM parameters), which is a different thing.
- A hidden honeypot field, plus a minimum time before submission is allowed.

**Errors**
- Shown inline, in `danger`, linked to the field with `aria-describedby`, and the field gets `aria-invalid`.
- On submit, errors are summarised and focus moves to the first invalid field.

**Submission**
- Sends JSON to `NEXT_PUBLIC_WAITLIST_ENDPOINT`:
  - `phone` in E.164 format (`+2507XXXXXXXX`);
  - `consent: true`;
  - `locale`;
  - `source`: `hero` or `final`.
- States: idle → submitting (button disabled and labelled "Joining…") → success or error. Results are announced through a polite live region.
- On success, the form is replaced by a confirmation in place, without moving focus away unexpectedly.
- **(call)** If the endpoint isn't configured (local development or preview), the form shows a clear "Waitlist isn't connected yet" notice instead of pretending to succeed.

**Endpoint contract (call).** This is what the site expects. The backend project implements it.
- **Request:** `POST` with JSON `{ phone, consent, locale, source, hp, elapsedMs }`.
  - `hp` is the honeypot value and `elapsedMs` the time from first focus to submit. Both are **sent to the server**, so the server can reject bots. Checking them only in the browser is trivially skipped.
  - The `<form>` also has `action={endpoint} method="post"`, so it still submits with JavaScript off. The backend must therefore also accept `application/x-www-form-urlencoded` and redirect back to `/{locale}?joined=1`. The implementation plan refines this to `/{locale}/?joined=1#joined`, so a CSS `:target` confirmation can show without JavaScript.
- **Responses, each with its own translated message:**

| Status | Body | Meaning |
|---|---|---|
| `201` | `{ status: 'joined' }` | Joined |
| `200` | `{ status: 'already_joined' }` | Number already on the list |
| `422` | `{ error: 'invalid_phone' \| 'consent_required' }` | Bad input |
| `429` | — | Rate limited |
| `5xx` or network failure | — | Generic error with a retry |

- **One step, no SMS code in v1.** The backend sends its confirmation SMS in the background. The page doesn't wait for it or ask for a code.
- On success the form is replaced in place by a plain confirmation: "You're on the list. We'll text you when Lynk launches." There's no share view, because there's no referral programme (Daniel, §18).
- **Production builds fail if `NEXT_PUBLIC_WAITLIST_ENDPOINT` isn't set.** The "not connected" notice above only ever appears in local development and previews.
- The backend must allow cross-origin requests from the production and preview domains. That's listed in the handoff to the backend project.

**Out of scope here:** rate limiting, CAPTCHA and SMS belong to the backend project. If that project picks a client-side bot widget (Turnstile, hCaptcha), the form has a slot reserved for it.

## 9. Motion — Thepeer, measured on 18 Dec 2026

**Thepeer reference values**
- Headlines reveal **word by word from behind line masks**: each word goes from `yPercent: 100, opacity: 0` to `0 / 1`.
- **0.5 s, `power1.out`, about 0.015 s between words.**
- Triggered when the headline's top reaches **60% down the viewport**.
- Plays once.

**Implementation (GSAP, via `@gsap/react`'s `useGSAP` inside client components)**
- **Section headlines:**
  - `SplitText.create(el, { type: 'lines,words', mask: 'lines', aria: 'auto', autoSplit: true, onSplit })`;
  - `onSplit` returns a `gsap.from(self.words, { yPercent: 100, autoAlpha: 0, duration: 0.5, ease: 'power1.out', stagger: 0.015, scrollTrigger: { trigger: el, start: 'top 60%', once: true } })`;
  - `autoSplit` re-splits correctly when the width changes or fonts load, which covers responsiveness and all three languages;
  - the two-tone `muted` span survives splitting, because SplitText splits nested elements.
- **Hero (call), in CSS rather than GSAP, so it never waits for JavaScript:**
  - The **H1 and the supporting line are visible at first paint**, neither split nor hidden. They're the Largest Contentful Paint element, and Chrome doesn't count invisible text, so hiding them would tie LCP to GSAP loading. This also matches Thepeer: the probe found no load animation in their hero, only the cookie banner.
  - On load, CSS keyframes:
    - draw the route line once: `stroke-dashoffset`, about 1.2 s, ease-in-out;
    - fade up the pill, the form and the phone: 16 px over 0.4 s, staggered by 0.08 s.
  - With reduced motion, the line is shown fully drawn and nothing moves.
  - The word-by-word reveal is used on **section headlines**, which is exactly where Thepeer uses it.
- **Blocks and cards:**
  - fade up **16 px over 0.4 s** (plan) with `power1.out` (Thepeer's curve);
  - cards in the same row are batched with `ScrollTrigger.batch` and staggered by 0.06 s;
  - triggered at the same 60% point, once.
- **Mockup moments (Bachs-style "live UI", once on enter, no loops):**
  - the Save goal bar fills;
  - the Circles progress ring completes;
  - the split sheet's four shares appear one after another.
  - **No counting-up numbers and no autoplaying video** (plan).
- **Hover and press (CSS):**
  - colour and background transitions, 250 ms ease-in-out (Thepeer, measured);
  - primary button `green-500` → `green-600`, pressed at `scale(.98)` **(call)**;
  - links nudge their arrow 2 px.
- **Accessibility and robustness:**
  - All motion is set up inside `gsap.matchMedia()`. With `prefers-reduced-motion: reduce`, **nothing is split and nothing is hidden**: content is simply visible, the route line is drawn, and the nav changes state instantly.
  - Hidden starting states are only ever applied by GSAP itself, when it starts up after first paint. Below-the-fold content is set to its hidden state at that moment. Anything already past its trigger (for example after a deep link to `#faq`) plays immediately. If GSAP fails to load, everything simply stays visible. Nothing is hidden by CSS waiting for JavaScript.
  - Only `transform` and `opacity` are animated. Triggers fire once and are cleaned up. No scroll-jacking and no smooth-scroll library.
  - SplitText's `aria: 'auto'` keeps the headline readable as one phrase for screen readers.

## 10. Claims gating

`src/content/claims.ts` holds boolean flags, all `false` in v1:
- `licensedPartners` (security card, "built with licensed partners" wording, and the footer's licensed-partners sentence);
- `fundPartner` (Save's "professionally managed fund" wording);
- `dataInRwanda`;
- `socialProof`;
- `waitlistCount`;
- `returnFigures`;
- `partnerLogos`.

Sections and cards render only when their flag is true. Each flag's comment says what has to be signed or true first, taken from the plan's claims table.

The "Your money, your name" and "Locked to you" security cards describe product design, not licences. **(call)** They ship in v1, worded as "Lynk is designed so…".

## 11. i18n, SEO, analytics

**Languages**
- Locales `en`, `rw`, `fr`. **Default `en` (call)**: `/` redirects to `/en`.
- On first visit, a small dismissible banner offers Kinyarwanda or French if `navigator.language` matches, and remembers the choice in `localStorage`.
- `<html lang>` is set per locale.
- Messages live in `messages/{en,rw,fr}.json`. EN comes from the plan. **All RW and FR text is drafted by the builder and reviewed by Daniel** (§18). Every drafted string is listed in `docs/translation-review.md` so he can go through it in one pass.

**SEO**
- Title and description per locale through `generateMetadata`.
- hreflang alternates, including `x-default` → `/en`.
- Open Graph images per locale, as static 1200×630 files. **(call)** Pre-rendered images rather than generated at runtime, to keep the static export simple.
- Organization and FAQPage JSON-LD.
- `sitemap.xml` and `robots.txt` as static routes. *Verify static-export support for metadata routes at build time.*

**Analytics**
- **Plausible, self-hosted (call)**, not PostHog. Plausible's script is about 1 KB and sets no cookies, so it fits the JavaScript budget and needs no consent banner. PostHog is tens of KB and stores identifiers.
- A small adapter wraps `plausible(event, { props })`. Its default does nothing. If `NEXT_PUBLIC_ANALYTICS_SRC` is set, it loads the self-hosted script.
- Events:
  - `waitlist_start` (first focus on a form);
  - `waitlist_submit`, `waitlist_success`, `waitlist_error`, each with `source` and `locale`;
  - `language_change`;
  - `scroll_depth` per section, from one observer.
- **Never** sends the phone number.

## 12. Responsiveness checklist (Daniel: "highly responsive")

- Mobile-first CSS. Breakpoints at 640, 768, 1024 and 1280 px, with fluid type and spacing in between. Container queries handle the bento and mockups.
- Verified at **360, 390, 412, 768, 1024, 1280, 1440 and 1920 px**:
  - no horizontal overflow;
  - every section readable;
  - forms usable with the on-screen keyboard open;
  - touch targets at least 44 × 44 px on mobile.
- Landscape phone (844 × 390): the hero stays usable and the nav doesn't cover the form.
- Interaction: INP under 200 ms; scroll listeners are passive or replaced by ScrollTrigger; no layout thrash during scroll.

## 13. Project shape

```
src/app/layout.tsx              pass-through root layout (required by next-intl static export)
src/app/page.tsx                redirect('/en')
src/app/[locale]/layout.tsx     html/body, fonts, setRequestLocale, generateStaticParams
src/app/[locale]/page.tsx       the 13 sections
src/app/[locale]/{privacy,terms}/page.tsx   stubs
src/components/sections/*       one server component per section
src/components/mockups/*        product UI mockups (server components)
src/components/ui/*             Button, PhoneField, Pill, Card, Eyebrow, TwoToneHeading, LanguageSwitch …
src/components/motion/*         client islands: SplitReveal, FadeUp, HeroIntro, NavController
src/components/waitlist/*       WaitlistForm (client), validation (pure TS)
src/content/claims.ts           claims flags
src/i18n/{routing,request}.ts   next-intl config
messages/{en,rw,fr}.json
src/styles/{tokens.css,globals.css}
public/fonts, public/images, public/og
docs/assets.md                  asset credits ledger
```

Tooling: TypeScript (strict), ESLint, Prettier, Vitest for pure logic, and Playwright with `@axe-core/playwright` for end-to-end and accessibility checks. Hosting: any static CDN.

## 14. Verification

- **Unit:** phone validation and E.164 formatting; claims flags gating section output.
- **End-to-end (Playwright, all three locales):**
  - the page renders with the right `lang`;
  - nav keyboard paths;
  - the mobile menu's focus trap and Esc;
  - the language switch keeps the anchor;
  - form validation errors and the submit success and error paths against a mocked endpoint;
  - the "not connected" state;
  - with reduced motion, all content is visible and nothing is split;
  - with JavaScript disabled, all content is visible;
  - no horizontal overflow at the §12 widths.
- **Accessibility:** axe finds no serious or critical violations at 390 and 1440 px; a manual keyboard pass and a VoiceOver spot check on the hero and the form.
- **Performance:** Lighthouse mobile run, LCP under 2.5 s and CLS under 0.05; check the JavaScript budget from the build output.

## 15. Left to the builder

- Exact visual details of each mockup within the system.
- Picking specific illustrations and photos within the licence rules.
- Component APIs, and draft RW/FR wording (flagged for review).
- Dot-grid opacity, the exact route-line path, and the stagger fine-tuning within the measured ranges.

## 16. Calls made in this document (for Daniel to check)

1. GSAP only, with CSS for hover and press. Motion is not added.
2. Satoshi for everything; Inter dropped.
3. Fluid `clamp()` type between the plan's mobile and desktop sizes.
4. Phosphor icons.
5. The plan's radii kept (8/12/32), not Bachs' tighter 3–6 px.
6. Nav gets Thepeer's hide-on-scroll on top of Bachs' frosted bar.
7. Waitlist buttons outside forms focus the hero form.
8. The logo is redrawn as SVG as a stand-in.
9. Social proof hidden in v1; two security cards ship, two are gated.
10. Default locale `en`, with a browser-language suggestion banner.
11. Dark tokens defined but no dark theme shipped.
12. Legal stub pages.
13. A "not connected" form state when no endpoint is set, in development and preview only; production builds fail without an endpoint.
14. Pre-rendered Open Graph images.
15. GSAP is loaded lazily after first paint and doesn't count toward the 150 KB budget.
16. The hero headline is static at first paint, with the hero intro in CSS; the word reveal is used on section headlines only, as on Thepeer.
17. The endpoint contract in §8, including the no-JavaScript form post and server-side bot signals.
18. Plausible rather than PostHog.
19. The footer's Company column holds contact and careers mailto links only.
20. Footer disclaimer: I read "skip that copy" as dropping only the licensed-partners sentence, keeping "Lynk is a technology company, not a bank. Investments can go down as well as up."
21. Invest mockup: I read "use the Invest mockup" as the full portfolio screen with values and changes. Every figure is illustrative, and the mockup carries a visible "Example" tag.
22. With no referral programme, the referral code field, the `?ref=` pre-fill and the share view are removed.

## 17. Launch blockers and placeholders

The site can be built and previewed with placeholders. These must be real before it goes public:
- The production domain, the legal entity name, the contact email and the social handles. All live in `src/content/site.ts`; they feed canonical URLs, hreflang, the sitemap, Open Graph URLs, Organization JSON-LD and the footer.
- The live waitlist endpoint and its cross-origin settings (backend project).
- Legal review of the drafted privacy notice and consent wording (§18). Real phone numbers aren't collected until both are approved.
- Daniel's review of all Kinyarwanda and French text (§18).
- Real answers for the FAQ items currently reading "We'll share this before launch" (cost, launch date, minimum to start).
- Every claims flag checked against what's actually signed (§10, §18).
- The trademark search for "Lynk" in Rwanda (plan).
- Written permission from MTN Rwanda (MoMo) and Airtel Rwanda (Airtel Money) to show their payment marks (§19). Without it, revert the pay line to text only.
- Final photography. The Unsplash photos are placeholders until Lynk's own shoot or Daniel's sign-off (§19).

## 18. Questions answered by Daniel (18 Dec 2026)

| # | Question | Answer |
|---|---|---|
| 1a | The footer disclaimer claims licensed partners before anything is signed | Skip that copy. The licensed-partners sentence is removed (see call 20) |
| 1b | Save's "professionally managed fund" | Use the proposed copy: "Automatic saving, daily, weekly or monthly." |
| 1c | Invest mockup showing real companies | Use the Invest mockup (see call 21) |
| 1d | FAQ "Who holds my money?" | Use the proposed copy: "At launch, licensed partners will hold your money, never Lynk. We'll name them here once agreements are signed." |
| 2 | "Early access for you and three friends" needs referral codes | Use the proposed copy: "Join the waitlist and be first in when we launch." No referral programme |
| 3 | Consent wording and privacy notice | Draft both now, marked for legal review |
| 4 | FAQ business facts (cost, launch date, minimum to start) | Not available. Answer "We'll share this before launch"; leave them out of the FAQPage structured data |
| 5 | Kinyarwanda and French review | Daniel reviews. The builder drafts all of it |

## 19. Daniel's feedback on the first build (19 Dec 2026)

Daniel reviewed the running site (nav, hero and waitlist form) and decided the following. Where this section conflicts with an earlier one, this section wins.

1. **No app-screen mockups anywhere, until a real mobile UI exists.** The hero's phone mockup, the bento card mockups, the Save goal, the Invest portfolio, the Go out tickets and the bill split are all dropped, together with the "Example" tags they needed.
   - The hero's right column is a **photo** of Rwandans or other Africans, from Unsplash. It shows people together: friends, family, a group saving or going out.
   - The feature sections use photos in place of mockups, on the same subject.
   - The bento cards each pair a photo crop with a large icon.
   - Photos must feature Rwandans or other Africans, ideally in Kigali or Rwanda. They are placeholders until Lynk's own shoot.
2. **Flags.** A round Rwanda flag appears in the hero's "Coming soon in Rwanda" pill and in the phone input's `+250` chip.
3. **Payment marks.** The "Pay with MoMo and Airtel Money" line shows the **real MTN MoMo and Airtel Money marks**, with the names kept for screen readers. This is Daniel's call, and it needs written permission from both companies before launch (§17).
4. **Phone input redesign.** The input is redesigned after the converter card on useaccrue.com:
   - a soft card with a small label row;
   - large, bold numerals that group as you type (`788 123 456`);
   - a round-flag `+250` chip, with no dropdown, because only Rwanda is supported.
   - All of §8's accessibility and behaviour stays.
5. **Logo.** Daniel likes the link mark ("two things linking together"), so it stays.

### §19 addendum (19 Dec 2026, later the same morning)

6. **Mock UI is allowed only if it is premium.** If a section uses a mock UI at all, it must be very clean and premium ("what would Apple do"), never a generic mockup. Photos stay the default.
7. **The lines stay, quieter.** Daniel loves the idea behind the lines, but finds them a bit too prominent. The impeccable review decides how far to tone down the route line and the rail rules.
8. **Impeccable design review.** Daniel asked that the impeccable skill review the whole UI: typography, spacing, buttons and the logo. It may change the logo, for example its size, while keeping the direction Daniel likes. Every feedback round is followed by an impeccable review, and its changes are then implemented.
9. **Models.** From 19 Dec, implementers run on Opus (latest, most capable) and reviewers on Fable.

### §19 addendum (19 Dec 2026, afternoon)

10. **Impeccable pass 1 is adopted.** Daniel delegated the design calls to the impeccable review ("let it decide"). These values replace §5 and §6:
    - **Hero type:** 40→64 px (French 36→56 px), tracking −0.025em, line height 1.06.
    - **Section headings:** tracking −0.02em.
    - **Two-tone headings:** each tone sits on its own line, with `text-wrap: balance`. The second tone on dark is green-50 at 65%.
    - **Lines:** one `--rule` token for every line, with a dark override. The rails show only from 1344 px.
    - **Hero lead:** 18→20 px in `body` colour.
    - **Logo:** the ring is made visible (r84, stroke 28, green-300), the mark is 32 px, and the favicon is a green tile.
    - **Nav:** a small Join button, and the languages shown as a row in the menu sheet.
    - **Legal pages:** styled in the rail.
    - **Source:** `.superpowers/sdd/2026-12-18-lynk-marketing-page/impeccable/pass1-critique.md`.
11. **Hero versions.** Daniel asked to see alternative hero versions, including typography and font, without deleting the current one. A lab on a separate branch builds four versions and a type specimen. The current hero stays as version A until he picks.
12. **No waitlist in the footer (Daniel).** The final CTA section and its second form are removed; the hero form is the only form.
    - The nav's Join button and the footer's "Join the waitlist" link lead to the hero form.
    - The footer (§7 item 13) becomes a full link footer in the style of Daniel's reference (useaccrue.com): link columns, the disclaimer and credits, and at the very end a very large, bold Lynk wordmark set into the background.
13. **Marquee (Daniel).** Add a marquee that moves left and right: two bands moving in opposite directions, colourful, with relevant, true phrases about Lynk.
    - **Colour:** it may use accent hues beyond the green scale, as long as contrast holds.
    - **Accessibility:** it needs a visible pause control (WCAG 2.2.2), pauses on hover and focus, and stops under reduced motion.
    - **Placement:** an impeccable design call.

