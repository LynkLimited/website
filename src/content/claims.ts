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

// Every flag ships false, with three deliberate exceptions (partnerNames, partnerLogos and
// appStores, below). Flip one only once the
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
  // The partner hub shows each partner's own logo (MTN MoMo, Airtel Money, BK, MO Capital, RNIT,
  // Ticqet), and the centre the Lynk mark alone. Ships ON: Daniel asked on 20 Dec 2026 ("can we
  // have all of them have their logos? Not just MTN and Airtel"). LAUNCH CHECKLIST: switch it off
  // unless each partner has agreed to its logo in writing; the hub then shows names (docs/assets.md).
  partnerLogos: true,
  // The partner hub (R95) and the Partners list (R99): MTN MoMo, Airtel Money, Bank of Kigali,
  // MO Capital, RNIT and Ticqet by name (src/content/partners.ts). Ships ON: Daniel asked for it on 20 Dec 2026 ("linking to more
  // capital, linking to our ticketing partner, linking to RNIT"). LAUNCH CHECKLIST: switch it off
  // unless each named partner has agreed to be named. Only MTN MoMo and Airtel Money show marks
  // (Daniel's exception) unless partnerLogos is on (R98).
  partnerNames: true,
  // The footer's "Get the app" pill (App Store and Google Play links). The one flag that ships ON:
  // Daniel turned it on on 19 Dec 2026 ("assume that the app is already built"), with links that
  // are "#" placeholders in site.ts. LAUNCH CHECKLIST: switch it off if the site goes live before
  // the app is in both stores, or set the real store URLs in site.ts (spec §17, docs/assets.md).
  appStores: true,
};
