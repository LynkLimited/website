export type ClaimKey =
  | 'licensedPartners'
  | 'fundPartner'
  | 'dataInRwanda'
  | 'socialProof'
  | 'waitlistCount'
  | 'returnFigures'
  | 'partnerLogos';

export type ClaimFlags = Record<ClaimKey, boolean>;

// Every flag ships false. Flip one only once the condition in its comment is true and written down.
export const claims: ClaimFlags = {
  // Contracts with the licensed partners are signed. Gates the security card, the "built with
  // licensed partners" wording and the footer sentence. Never call Lynk itself licensed, regulated,
  // certified or a bank.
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
  // Each partner (MTN, Airtel, BK, RNIT, Mo Capital, Ticqet) has agreed to its logo in writing.
  // Until then, partner names are plain text.
  partnerLogos: false,
};
