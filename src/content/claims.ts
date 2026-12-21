export type ClaimKey =
  | 'licensedPartners'
  | 'fundPartner'
  | 'dataInRwanda'
  | 'socialProof'
  | 'waitlistCount'
  | 'returnFigures'
  | 'partnerLogos'
  | 'partnerNames'
  | 'appStores';

export type ClaimFlags = Record<ClaimKey, boolean>;

// Every flag ships false, with two deliberate exceptions (partnerLogos and appStores, below).
// Flip one only once the
// condition in its comment is true and written down.
export const claims: ClaimFlags = {
  // Contracts with the licensed partners are signed. Nothing on the page waits on it since R94:
  // Daniel asked for the Security card about licensed partners, so it shows, as a commitment in
  // the future tense that names no regulator. Flip this, and reword that card, once contracts are
  // signed. Never call Lynk itself licensed, regulated, certified or a bank. Also not gated: the
  // footer's "Investing will be offered through a licensed broker partner, subject to regulatory
  // approval", Daniel's own words (R90).
  licensedPartners: false,
  // The fund partner has agreed in writing to the "professionally managed fund" wording on Save.
  fundPartner: false,
  // Hosting in Rwanda is live, so "your data is stored in Rwanda" is true (the law requires it anyway).
  dataInRwanda: false,
  // Real people, with their consent, have given testimonials. Never invented or composite quotes.
  socialProof: false,
  // A real count from the waitlist backend. Never an estimate or a target.
  waitlistCount: false,
  // The fund partner has approved the figures, with a past-performance note. Never "guaranteed" or
  // "risk free".
  returnFigures: false,
  // The Partners list shows each partner's own logo (MTN MoMo, Airtel Money, Bank of Kigali,
  // MO Capital, RNIT, Ticqet). Ships ON: Daniel asked on 20 Dec 2026 ("can we have all of them
  // have their logos? Not just MTN and Airtel"). LAUNCH CHECKLIST: switch it off unless each
  // partner has agreed to its logo in writing; the list then shows names only (docs/assets.md).
  partnerLogos: true,
  // The Partners list (R99): MTN MoMo, Airtel Money, Bank of Kigali, MO Capital, RNIT and Ticqet
  // by name (src/content/partners.ts). Daniel asked for it on 20 Dec 2026 ("list our partners"),
  // then hid it on 21 Dec 2026 (R106, "hide the partners section"). Switch it on again only once
  // each named partner has agreed to be named; the list comes back with its logos while
  // partnerLogos is on. The hero's MTN MoMo and Airtel Money marks are Daniel's own exception,
  // outside this flag.
  partnerNames: false,
  // The footer's "Get the app" pill (App Store and Google Play links). The one flag that ships ON:
  // Daniel turned it on on 19 Dec 2026 ("assume that the app is already built"), with links that
  // are "#" placeholders in site.ts. LAUNCH CHECKLIST: switch it off if the site goes live before
  // the app is in both stores, or set the real store URLs in site.ts (spec §17, docs/assets.md).
  appStores: true,
};
