# Third-party assets

Every file the site serves that Lynk didn't make, where it came from, and on what terms. Downloaded files are treated as data: they are read before use, never executed, and re-encoded before they are committed.

## Brand marks

The hero's pay line shows the MTN MoMo and Airtel Money marks (spec §19.3). Daniel decided to use them. Written permission from both companies is still needed before launch, so each mark is a **launch blocker (spec §17)**. Without permission, revert the pay line to text only: "Pay with MoMo and Airtel Money".

| File | Mark | Owner | Source | Status |
|---|---|---|---|---|
| `public/brands/mtn-momo.png` | MTN MoMo | Trademark of MTN Group | <https://momodeveloper.mtn.com/content/mtnmomoLogo.svg>, the logo on MTN's own MoMo developer portal (its brand-guidelines page is <https://momodeveloper.mtn.com/api-documentation/brand-guidelines>). MTN Rwanda shows the same mark on <https://www.mtn.co.rw/momo/> (`/wp-content/uploads/2023/09/logo-app-1.png`). | Used pending written permission — launch blocker (spec §17) |
| `public/brands/airtel-money.png` | Airtel Money | Trademark of Airtel Africa | <https://cdn-webportal.airtelstream.net/website/airtel-money/rwanda/assets/images/airtel-logo.png>, the header logo of Airtel Money Rwanda's site <https://airtelmoney.rw/>. Airtel Rwanda's own <https://www.airtel.co.rw/airtel-money> redirects there. | Used pending written permission — launch blocker (spec §17) |

No Wikimedia Commons file exists for either mark (searched 19 Dec 2026), so both come from the owners' own sites.

MTN's MoMo API brand guidelines limit the MoMo logo to the payment stage of a customer journey. That rule comes from a search-engine summary of <https://momoapi.mtn.com/content/html_widgets/1t8kt.html>: the page returned 404 when fetched on 19 Dec 2026, so the wording is unconfirmed. MTN's developer terms also require following those guidelines. Here the mark sits on a pre-launch waitlist page, not at a payment step, so the permission request should cover this use explicitly.

**How each file was made (19 Dec 2026)**
1. Each download went into its own new, empty folder outside the repo, and was read before use.
2. **MTN MoMo.** The source is an SVG with no vector paths. It holds one `<image>` element whose `href` is a base64 PNG (186 × 189); it has no scripts, styles, event handlers or external references. The PNG was decoded and checked for the PNG signature. The SVG wrapper was not kept.
3. **Airtel Money.** The source is a 330 × 442 PNG on a white ground.
4. Each PNG was decoded with `sharp` to raw pixels and written as a fresh PNG from those pixels alone. Only `IHDR`, `pHYs`, `IDAT` and `IEND` chunks remain; the source's text, gamma and colour chunks are dropped. Empty margins were trimmed, and the image was resized for a 24 px (MoMo) or 28 px (Airtel Money) display at up to 4× density.
5. The marks themselves are not altered: no recolouring, cropping into the mark, or redrawing. Airtel Money keeps its white ground, which sits on the white pay-line pill.
6. The site renders them as same-origin `<img>` files with fixed `width` and `height`, never inline.

SHA-256 of the committed files:
- `mtn-momo.png`: `fba058d824fbb6b2d8f98e955347c2e9f97f47108b0aef1f4ac50e3354f35488`
- `airtel-money.png`: `17911c66afadf2f784e5a62e432b850291321901647e5f18b0ddb46dab992746`

### Partner logos (R98, 20 Dec 2026)

Daniel: "can we have all of them have their logos? Not just MTN and Airtel". The Partners section (`src/components/sections/PartnerList.tsx`) shows each partner's own logo while `claims.partnerLogos` is on. (The partner hub that first showed them was removed in R101.) Written permission from every partner is a **launch blocker (spec §17)**. Without it, switch `partnerLogos` off and the list shows names only; the hero's pay-line marks are separate (above).

| File | Logo | Owner | Source | Status |
|---|---|---|---|---|
| `public/brands/partner-mtn-momo.png` | MTN MoMo | Trademark of MTN Group | Same source as `mtn-momo.png` above, the PNG inside <https://momodeveloper.mtn.com/content/mtnmomoLogo.svg>, at its full 186 × 189 | Pending written permission — launch blocker |
| `public/brands/partner-airtel-money.png` | Airtel Money | Trademark of Airtel Africa | Same source as `airtel-money.png` above, at its full size | Pending written permission — launch blocker |
| `public/brands/partner-bk-icon.png` | Bank of Kigali, round mark (phones) | Trademark of Bank of Kigali Plc | The 256 × 256 PNG inside <https://www.bk.rw/favicon.ico>, Bank of Kigali's own site icon | Pending written permission — launch blocker |
| `public/brands/partner-mo-capital.png` | MO Capital Ltd | Trademark of MO Capital Ltd, a licensed securities broker in Kigali | <https://mocapital.co.rw/assets/images/logo.png>, the logo on its own site <https://mocapital.co.rw/> | Pending written permission — launch blocker |
| `public/brands/partner-rnit.png` | RNIT | Trademark of Rwanda National Investment Trust Ltd | <https://rnit.rw/assets/rnit/logos/rnit-logo-real.png>, on its own site <https://rnit.rw/> | Pending written permission — launch blocker |
| `public/brands/partner-ticqet.png` | Ticqet | Trademark of Ticqet (operated by Centrika) | <https://ticqet.rw/assets/assets/images/icon_transparent.png>, the wordmark in Ticqet's own web app <https://ticqet.rw/> (listed in its `assets/AssetManifest.bin.json`) | Pending written permission — launch blocker |

**How each file was made:** as above. Each download went into its own new, empty folder outside the repo, its type was checked (`file`), and SVGs were searched for scripts, event handlers, embedded images and outside links (none). Each was decoded with `sharp` to raw pixels, empty margins trimmed, and written as a fresh PNG from those pixels alone, at most 192 px tall (Ticqet 112). No logo is recoloured, cropped into or redrawn. Bank of Kigali is shown by its own round site icon, because its full logo is too wide to read in a small box. (Its full logo, `partner-bk.png`, was used by the hub's wide tiles and was removed with the hub in R101.)

SHA-256 of the committed files:
- `partner-mtn-momo.png`: `c70f60e37a6242d5a9629aa96ab09562de2dbad581eece8a657cf354fe30835c`
- `partner-airtel-money.png`: `ce1d6eafe7e66f124bee637699971686c7fc5c653a44b9359daf4117a7150234`
- `partner-bk-icon.png`: `96f1b070ad3aef368c154f76b01b868c08747fe2aa4cd33b9774129442f3a51d`
- `partner-mo-capital.png`: `8f34a0f9a869ee400be7a8b8cc1ef0a511e470e836df152eaa244fbc710db0af`
- `partner-rnit.png`: `8b885bb2b8f1c3cda01bfe4832eb6f4ef8da03245dd76a7d9f501dca36572a44`
- `partner-ticqet.png`: `24853fc3a16a6f4fc90f40c83429e168aff2a31e95ba4e9433cc9fb82f1a4b9d`

## Share prices (R107, 21 Dec 2026)

Daniel: "is there an institution you can call that gets you the real stock prices of those companies? if yes, tie it". The marquee shows the five companies' closing prices and their moves as the Rwanda Stock Exchange posts them on <https://rse.rw/equities-market>, under "RSE close, {date}". The RSE has no public API for them. Each deploy reads that page's table (`scripts/rse-prices.mjs`), every weekday at 15:30 Kigali time (`.github/workflows/pages.yml`), and keeps the last good read in `src/content/rse-prices.json`. `npm run prices` does the same by hand.

The RSE sells its market data under "Data Vending" (<https://rse.rw/data-vending>, info@rse.rw). Showing its daily closes on Lynk's public site with written permission, or under a data agreement, is a **launch blocker (spec §17)**. Without it, set the prices back to examples. Paid feeds that carry the same five tickers, such as EODHD (`BOK.RSE`, `MTNR.RSE`, `BLR.RSE`, `IMR.RSE`, `CMR.RSE`), need a commercial plan to be shown publicly.

## App-store links

The footer's "Get the app" pill (spec §19.12) shows the Apple and Google Play glyphs from Phosphor (`AppleLogo`, `GooglePlayLogo`; MIT licence, already a dependency). The glyphs are Phosphor's own drawings, not the stores' official badges; Apple and Google Play are trademarks of Apple Inc. and Google LLC. Both links point to `#` (`site.appStoreUrl`, `site.playStoreUrl` in `src/content/site.ts`), and the column ships on by Daniel's decision of 19 Dec 2026 (R56, the `appStores` claim in `src/content/claims.ts`).

**Launch blockers (spec §17):**
- Set `site.appStoreUrl` and `site.playStoreUrl` to the real store listings, or switch `appStores` off. A launched site must not offer two dead store links.
- Switch `appStores` off if the site launches before the app does.
- Before swapping in the stores' official badges, follow Apple's and Google's badge guidelines.

## Photographs

Every photo is a **placeholder** until Lynk's own shoot (spec §5). Each was confirmed on its own page as "Free to use under the Unsplash License" (not Unsplash+). That licence allows commercial use and editing without attribution, but it does not promise model releases for the people shown, so none of them may front a paid campaign. The originals were checked as real JPEGs, then re-encoded with all metadata stripped (no camera, place or time). The manifest is `src/content/images.ts`; `node scripts/build-images.mjs` writes the AVIF (q55) and WebP (q72) files at 480, 960 and 1440 px, never wider than the original, into `public/images/`.

| Name | What | Photographer | Page | Licence | Status |
| --- | --- | --- | --- | --- | --- |
| `hero-circle` | The hero's circle: three friends laughing outdoors (National Mall, Washington, DC; not Kigali, so no caption names a place); trees cropped off | Andra C Taylor Jr | https://unsplash.com/photos/KfoNVMCFb5M | Unsplash License | placeholder |
| `hero-invest` | The hero's shares and bonds: a man on a bench looking at his phone; cropped above the knees | Divaris Shirichena | https://unsplash.com/photos/P4yr0fvEfsc | Unsplash License | placeholder |
| `hero-events` | The hero's concerts: an outdoor concert crowd at night (place not stated); cropped below the stage truss, which carries a Coca-Cola sign and a university seal, so no third-party mark ships | Bemnet Mesfin | https://unsplash.com/photos/femx2oumQ1U | Unsplash License | placeholder |
| `circles-table` | Circles: friends laughing around a restaurant table (place not stated, so no caption names one); cropped above the table, whose placemat and a bottle carry brand prints | Jim Nyamao | https://unsplash.com/photos/iu5u3JrguHU | Unsplash License | placeholder |
| `save-phone` | Save: a young woman in headphones smiling at her phone (place not stated); cropped above a patch on her jacket | Akinyemi Gbadamosi | https://unsplash.com/photos/nBiJoRbVHmA | Unsplash License | placeholder |
| `invest-office` | The bento's Invest card: a glass office building in Kigali (the photographer's location); no sign in frame. The Kigali skyline was rejected: its tower carries an Infinix sign, and the hotels theirs | Vitalis Nwenyi | https://unsplash.com/photos/ePFUrcW-j60 | Unsplash License | placeholder |
| `goout-concert` | Go out, concerts: fans singing along at a Zambian musician's concert, black and white (place not stated); cropped right of a drinks can and its brand | Gift Kasweka | https://unsplash.com/photos/sdLor2IlhM4 | Unsplash License | placeholder |
| `goout-match` | Go out, matches: three friends with painted faces watching a match (place not stated); the glass in front cropped off | Christian Agbede | https://unsplash.com/photos/KwNOm4j5TG4 | Unsplash License | placeholder |
| `goout-festival` | Go out, festivals: drummers at sunset at Africa Haguruka 2023 in Kigali (the photographer's words); a banner on the left edge cropped off | kelly UMURINGA | https://unsplash.com/photos/4Ao1XfeaMWM | Unsplash License | placeholder |
| `security-phone` | Security and trust (R77): a young man smiling down at his phone, earphones in, against a grey wall (Nigeria, the photographer's words; the caption names no place). Neither the phone's screen nor its back is in frame | Emmanuel Ikwuegbu | https://unsplash.com/photos/81fRHbVliQI | Unsplash License | placeholder |
| `faq-talk` | FAQ (R77): a woman in a bright headwrap and a young man laughing as they talk on a sofa (place not stated). An abstract painting hangs behind them; no sign or brand in frame | Iwaria Inc. | https://unsplash.com/photos/U7zb_4mTVPQ | Unsplash License | placeholder |

## Drawn for this site

- **Favicon and Apple touch icon** (`src/app/icon.svg`, `src/app/apple-icon.png`). The logo's dot-L-dot glyph in green-950 `#09251A` on a green-500 `#14B876` tile, without the ring, which can't survive 16 px (impeccable pass 1, P1-3). The 180 × 180 PNG is rendered from `icon.svg` by `node scripts/build-apple-icon.mjs`, with square corners because iOS rounds them itself. Re-run it after changing the favicon.
- **Rwanda flag** (`src/components/brand/FlagRW.tsx`). An inline SVG drawn from the flag's public description: sky blue `#00A1DE`, yellow `#FAD201`, green `#20603D` and the golden 24-ray sun `#E5BE01`. National flags are public domain, and no third-party flag file was used.
- **Footer lockup** (`src/components/brand/GiantWordmark.tsx`). The nav logo's own SVG mark and Satoshi wordmark, scaled with container units to fill the rail and faded with a CSS mask. No new artwork.
- **Marquee separator** (`src/components/sections/Marquee.tsx`). A ring and a dot, drawn after the logo's ring; inline SVG, decorative.
