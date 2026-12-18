# Lynk: what it is and the marketing page plan

Dec 18, 2026 · @Daniel

> Source document, kept as written. The design that builds on it is
> `2026-12-18-lynk-marketing-page-design.md`; where the two differ, the design notes the change and who made it.

## What Lynk is

Lynk is one app where young Rwandans save, invest and go out, on their own or with the people they trust. MoMo moves money and banks hold it. Lynk helps people grow it together.

What it does:

- Pay: add money from MoMo, Airtel or a bank, send to friends, pay for things.
- Save: savings goals and automatic saving into a fund that earns more than a bank account.
- Invest: own shares of Rwanda's listed companies and government bonds, starting from small amounts.
- Go out: find concerts, sport and events, buy tickets, split the cost with friends.
- Circles: our digital ikimina. Friends save, invest or plan an event together, and every member's money stays in their own name.

**Who it is for first.** Rwandans aged 18 to 35 in Kigali: students and young professionals who use MoMo every day, go to events and want to start owning something. Next come ikimina groups across the country, then Rwandans abroad.

**One line pitch.** Lynk links you, your circle and your money.

**What makes it different.** MoMo is built for moving money, bank apps for banking, ticketing sites for organisers. Lynk is the only one that connects spending, saving, investing and going out, built around the groups Rwandans already save with.

## Inspiration: what we borrow

We take Bachs' structure and restraint and Thepeer's warmth and people, then swap their accent colours for Lynk green. Both sites were checked on 18 December 2026.

| | Bachs | Thepeer |
|---|---|---|
| Feel | Calm, precise, premium | Friendly, human, African |
| Background | Off white #f7f8fb with a faint dot grid, thin vertical rule lines framing the page | Plain white, soft grey cards #f8f8f8 |
| Accent | Indigo #5458f2, hsl(238 86% 64%) | Blue #0069ff, hsl(215 100% 50%) |
| Type | Manrope; hero at 86 px, weight 500, tight letter spacing (about −0.05em) | Satoshi and their own Thepeer Sans; hero at 60 px, weight 500, about −0.04em |
| Headlines | Two tone: a bold first phrase in near black, then a sentence in grey | Short statements, revealed word by word as you scroll |
| Visuals | Product UI mockups, a soft 3D ribbon, metal coins with currency symbols | A flat illustration of a crowd of African people on the move, plus UI snippets |
| Layout | Bento grid of feature cards, logo strip, small corner radii (3 to 6 px) | Two column cards with UI, logo strip, rounder buttons (6 px) |
| Trust | Security badges, and a footer note that accounts come from licensed partners and returns are not guaranteed | Partner logos, security and anti money laundering claims |

What Lynk takes:

- From Bachs: the framed grid with rule lines, the two tone headlines, the bento feature grid, real product UI in every section, and the honest footer about licensed partners.
- From Thepeer: people at the centre. Illustrations or photos of young Rwandans going out and saving together, and text that reveals as you scroll.
- From both: lots of white space, one accent colour used sparingly, medium weight headlines with tight spacing, and a single clear call to action.

What Lynk leaves: developer and agent content, enterprise sections, multi currency messaging, and the indigo and blue accents.

## Colour system

Lynk green is hsl(156 80% 40%), a vivid green with the same punch as Bachs' indigo and Thepeer's blue. Everything is authored in HSL. Every text and background pair below was checked against the WCAG AA contrast minimum of 4.5:1 for body text.

### Green scale (hue 156)

| Token | HSL | Hex | Use |
|---|---|---|---|
| green-50 | hsl(156 70% 96%) | #eefcf6 | Tinted section backgrounds |
| green-100 | hsl(156 68% 91%) | #d8f8eb | Chips, highlights, selected states |
| green-200 | hsl(156 64% 82%) | #b4eed7 | Borders on green surfaces |
| green-300 | hsl(156 60% 68%) | #7cdeb7 | Illustration fills |
| green-400 | hsl(156 62% 52%) | #39d094 | Primary colour in dark mode |
| green-500 | hsl(156 80% 40%) | #14b876 | Lynk green. Logo, primary button fill, key highlights |
| green-600 | hsl(156 84% 33%) | #0d9b62 | Primary button hover; text only at 24 px and up |
| green-700 | hsl(156 82% 27%) | #0c7d50 | Green text and links on light backgrounds (4.95:1) |
| green-800 | hsl(156 74% 21%) | #0e5d3d | Text on green-100 chips (6.97:1) |
| green-900 | hsl(156 64% 15%) | #0e3f2b | Dark green feature sections |
| green-950 | hsl(156 60% 9%) | #09251a | Text on Lynk green buttons (6.30:1), footer background |

Primary button: green-500 fill with green-950 text. White text on Lynk green only reaches 2.6:1, so it fails; dark text on bright green is also more distinctive.

### Neutrals (slightly green tinted)

| Token | HSL | Hex | Use |
|---|---|---|---|
| ink | hsl(160 25% 7%) | #0d1613 | Headlines |
| body | hsl(160 14% 22%) | #30403b | Body text (10.5:1 on bg) |
| muted | hsl(160 8% 40%) | #5e6e69 | Secondary text, the grey half of two tone headlines (5.2:1) |
| line | hsl(150 12% 88%) | #dde4e0 | Rule lines, card borders |
| surface | hsl(150 16% 95%) | #f0f4f2 | Cards |
| bg | hsl(150 20% 98%) | #f9fbfa | Page background |

### States

| Token | HSL | Hex | Contrast on white |
|---|---|---|---|
| danger | hsl(4 74% 46%) | #cc2a1e | 5.35:1 |
| warning (text) | hsl(38 92% 32%) | #9d6607 | 4.87:1 |
| info | hsl(212 80% 46%) | #176fd3 | 4.94:1 |
| success | use green-700 for text, green-500 for icons | | 4.95:1 |

### Dark mode

| Token | HSL | Hex | Note |
|---|---|---|---|
| bg | hsl(160 24% 6%) | #0c1311 | Page |
| surface | hsl(160 18% 10%) | #151e1b | Cards |
| line | hsl(160 12% 18%) | #283330 | Borders |
| text | hsl(150 20% 96%) | #f3f7f5 | 17.4:1 on bg |
| muted | hsl(155 8% 66%) | #a1afa9 | 8.3:1 on bg |
| primary | hsl(156 62% 52%) | #39d094 | green-400; text on it is green-950 (8.3:1) |

### Rules

- Green means action or money growing. Use it once per screen region, never as decoration everywhere.
- Never show gains and losses with colour alone: add a + or − sign or an arrow.
- Keep away from MTN yellow, Airtel red and the Rwandan flag's blue, yellow and green together.

### Tokens as CSS

Store each colour as bare HSL channels so opacity works anywhere, for example `hsl(var(--green-500) / 0.12)`.

```css
:root {
  --green-50: 156 70% 96%;
  --green-100: 156 68% 91%;
  --green-200: 156 64% 82%;
  --green-300: 156 60% 68%;
  --green-400: 156 62% 52%;
  --green-500: 156 80% 40%;
  --green-600: 156 84% 33%;
  --green-700: 156 82% 27%;
  --green-800: 156 74% 21%;
  --green-900: 156 64% 15%;
  --green-950: 156 60% 9%;
  --ink: 160 25% 7%;
  --body: 160 14% 22%;
  --muted: 160 8% 40%;
  --line: 150 12% 88%;
  --surface: 150 16% 95%;
  --bg: 150 20% 98%;
  --danger: 4 74% 46%;
  --warning: 38 92% 32%;
  --info: 212 80% 46%;
  --primary: var(--green-500);
  --primary-ink: var(--green-950);
}

[data-theme='dark'] {
  --bg: 160 24% 6%;
  --surface: 160 18% 10%;
  --line: 160 12% 18%;
  --ink: 150 20% 96%;
  --body: 150 20% 96%;
  --muted: 155 8% 66%;
  --primary: var(--green-400);
  --primary-ink: var(--green-950);
}
```

A note on accuracy. HSL makes colours easy to reason about and to build scales from, but it does not make them more accurate on screen. Accuracy comes from the colour space (these are all sRGB) and the device. HSL lightness also is not how eyes see: a green looks brighter than a blue at the same lightness, which is why every pair here was contrast checked rather than trusted. If the scale ever needs to look perfectly even, move the tokens to OKLCH; the hex values stay the source for Figma and print.

## Page structure

Thirteen sections, top to bottom, all leading to one action: join the waitlist with a phone number.

*(A page-structure diagram was in the original and did not survive pasting; the section list below carries the same order.)*

The waitlist button appears three times: in the nav, the hero and the final call. Everything between them earns the click.

## Section by section

The page has one job before launch: get people onto the waitlist with their phone number. Every section ends by pointing back to that.

1. **Navigation**
   - Logo left. Links: Save, Invest, Go out, Circles, Security. Language switch: English, Kinyarwanda, French.
   - One button on the right: Join the waitlist.
   - Sticky, with a frosted background once you scroll.
2. **Hero**
   - Headline (two tone): "Save, invest and go out." in ink, then "Together, with the people you trust." in muted grey.
   - Line under it: "Lynk links you, your circle and your money. Built in Kigali."
   - Action: phone number field with a +250 prefix and a Lynk green Join the waitlist button. Phone, not email, because that is how this audience lives.
   - Visual: a phone showing the Lynk home screen (wallet, a circle card, an upcoming event), with a soft green line motif from the logo running behind it.
   - Below the fold line: "Pay with MoMo and Airtel Money" as plain text, not logos, until we have written permission to use their marks.
3. **Everything in one app (bento grid).** Five cards, each with real UI, not icons:
   - Save: a goal card filling up. "Set a goal and let it grow."
   - Invest: a share card for BK Group with an amount field. "Own a piece of Rwanda's biggest companies, starting small."
   - Go out: a ticket with a QR code. "Tickets for the shows you actually go to."
   - Circles: five faces around a progress ring. "Your ikimina, on your phone."
   - Pay: an add money sheet with MoMo and Airtel. "Top up in seconds."
4. **Circles**
   - Headline: "Your ikimina, without the notebook." Grey continuation: "Save, invest or plan a trip with friends, family or colleagues."
   - How it works, 3 steps: start a circle and invite people; agree how much and how often; watch it grow together.
   - The trust line: "Everyone's money stays in their own name. No one holds the pot."
   - Visual: illustration of young Rwandans around a table, in the warm, human style of Thepeer.
5. **Invest**
   - Headline: "Own a piece of Rwanda." Grey: "Shares in the companies you use every day, and government bonds."
   - Points: start with a small amount; place an order any time and it fills when the market opens; see everything you own in one place.
   - Visual: a portfolio screen with BK Group, MTN Rwanda and Bralirwa.
   - Footnote: "Investing involves risk. The value of investments can go down as well as up."
6. **Save**
   - Headline: "Savings that work while you sleep." Grey: "Automatic saving into a professionally managed fund."
   - Points: save daily, weekly or monthly; round up your payments; withdraw when you need it.
   - No return figures until the fund partner signs off on them (see the claims section).
7. **Go out**
   - Headline: "Kigali, booked." Grey: "Concerts, matches and festivals, with tickets you can split."
   - Visual: a row of event cards (placeholder events until a ticketing partner is signed) and a split payment sheet showing four friends.
   - Point: "Save for the big show before tickets drop."
8. **How it works.** Three numbered steps in one row: sign up with your phone number and ID; add money from MoMo or Airtel; save, invest and go out.
9. **Security and trust.** Four cards in a grid, Bachs style:
   - Your money, your name: every franc, share and unit is recorded in your own name.
   - Licensed partners: money is held by partners licensed by BNR and CMA. Only publish this card once those agreements are signed.
   - Data stays in Rwanda: personal data is stored in Rwanda, as the law requires.
   - Locked to you: PIN, device binding and alerts on every transaction.
10. **Social proof**
    - Before launch: waitlist count and short quotes from real early testers, with their permission.
    - No invented testimonials, no fake numbers, no logos of companies we do not work with.
11. **FAQ.** Is Lynk a bank? Who holds my money? How much do I need to start? What is a circle? What does it cost? When do you launch? Which languages?
12. **Final call to action**
    - Headline: "Bring your circle." Grey: "Join the waitlist and get early access for you and three friends."
    - Phone field and button again, on a green-900 section with green-400 accents.
13. **Footer**
    - Columns: Product, Company, Legal, Contact. Social links. Language switch.
    - Disclaimer: "Lynk is a technology company, not a bank. Payments, savings and investments are provided by licensed partners. Investments can go down as well as up."

## Type, layout, components and motion

### Type

- Headlines: Satoshi, weight 500, tight letter spacing. Body: Inter. Both are free; confirm the licences before launch.
- Fonts are subset to Latin with French accents and loaded early, so the hero never flashes a fallback font.

| Style | Desktop | Mobile | Letter spacing |
|---|---|---|---|
| Hero | 72 px / 1.02 | 44 px / 1.05 | −0.04em |
| Section headline | 48 px / 1.08 | 32 px / 1.12 | −0.03em |
| Card title | 24 px / 1.25 | 20 px / 1.3 | −0.01em |
| Body | 18 px / 1.55 | 16 px / 1.55 | 0 |
| Small and footnotes | 14 px / 1.45 | 13 px / 1.45 | 0 |

### Layout

- Content sits on a 1,200 px rail with a 12 column grid and 24 px gutters.
- Thin vertical rule lines in line frame the rail on wide screens, as on Bachs. They disappear on mobile.
- Section padding: 128 px top and bottom on desktop, 80 px on mobile.
- Corner radius: 8 px for buttons and inputs, 12 px for cards, 32 px for phone frames.
- Design mobile first: most visitors arrive from WhatsApp, Instagram and X on mid range Android phones.

### Components

- Primary button: green-500 fill, green-950 text, 48 px tall; hover goes to green-600.
- Secondary button: 1 px ink outline, ink text.
- Phone field: +250 prefix, numeric keyboard on mobile, inline error text in danger.
- Announcement pill: small rounded label above the hero, for launch news.
- Bento card: surface background, 1 px line border, title top left, real UI below.
- Step card, event card, FAQ accordion, security card, footer.

### Motion

- Section headlines reveal line by line as they scroll into view, the Thepeer effect.
- Cards fade up 16 px over 400 ms with an ease out curve.
- In the hero, the green route line from the logo draws itself once on load.
- Respect the reduced motion setting: with it on, everything simply appears.
- No counting up numbers and no autoplay video.

### Imagery

- Commission a Rwandan illustrator for people in a flat, warm style: friends at a concert, a circle meeting, a student checking savings.
- Product screens come from the real app designs, never stock UI.
- Photography, if used, shows real places in Kigali and people who have agreed to be photographed.

## Claims, build, SEO and analytics

### Claims we can and cannot make

Lynk is not licensed yet, and a finance page that overpromises is a problem with regulators and users. Until each item is true and written down, the page does not say it.

| Claim | Status | Rule |
|---|---|---|
| "Licensed", "regulated", "certified wallet", "bank" | Not yet | Say "built with licensed partners" only once contracts are signed. Never call Lynk itself a bank or certified |
| Return figures, "guaranteed", "risk free" | Not allowed | Show a return only with the fund partner's approval and a past performance note |
| Partner logos (MTN, Airtel, BK, RNIT, Mo Capital, Ticqet) | Needs permission | Plain text until each partner agrees in writing |
| Testimonials and user numbers | Only real ones | Real people, with consent; real counts |
| Data stored in Rwanda | Allowed once true | Required by law anyway; say it when hosting is live |

Also check the name: there is already a Lynk wallet app in Jamaica, so search Rwanda's trademark register before printing anything.

### Build

- Next.js with static pages, Tailwind wired to the HSL tokens above, and next-intl for English, Kinyarwanda and French.
- The waitlist collects phone numbers, which is personal data, so the form posts to a small service hosted in Rwanda, even if the static pages sit on a global CDN.
- Waitlist form: phone number, a consent checkbox, an optional referral code, bot protection and rate limits. Send a confirmation SMS.

### SEO

- A title and description per language, hreflang tags for en, rw and fr, and Open Graph images for WhatsApp and X previews.
- Structured data for the organisation and the FAQ. Sitemap and robots file.

### Analytics

- Use a privacy friendly tool that can be self hosted in Rwanda, such as Plausible or PostHog, so no personal data leaves the country.
- Track: visits, scroll depth per section, waitlist starts and completions, referral sources, language chosen.

### Performance and accessibility targets

- Largest content loads in under 2.5 seconds on a mid range Android phone over 4G. First load under 1 MB.
- Images in AVIF or WebP with sizes set; fonts subset and preloaded.
- WCAG AA contrast (already checked in the colour section), visible focus states, full keyboard use, alt text on every image.
