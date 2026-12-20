/**
 * Lynk's partners, one list for the hub (R95, R98) and the Partners section (R99): who each is,
 * what it does in Lynk, and its logo. Named on the page under claims.partnerNames, by logo under
 * claims.partnerLogos: both ship on at Daniel's request and are launch-checklist items (claims.ts).
 * Logo sources and hashes: docs/assets.md. Add a partner here only once it has agreed.
 */

export type PartnerRole = 'mobileMoney' | 'bank' | 'sharesBonds' | 'funds' | 'tickets';
export type PartnerImg = { src: string; width: number; height: number };
export type PartnerKey = 'mtn' | 'airtel' | 'bk' | 'mocapital' | 'rnit' | 'ticqet';

export type Partner = {
  key: PartnerKey;
  /** As the partner writes it. */
  name: string;
  role: PartnerRole;
  /** Money in (pay in from) or out (spent or invested through). */
  side: 'in' | 'out';
  /** The small mark beside the written name in the hub when partnerLogos is off (R95). */
  mark?: PartnerImg;
  /** The partner's own logo (R98); `logoSquare` is a squarer one for small boxes. */
  logo: PartnerImg;
  logoSquare?: PartnerImg;
};

export const PARTNERS: readonly Partner[] = [
  {
    key: 'mtn',
    name: 'MTN MoMo',
    role: 'mobileMoney',
    side: 'in',
    mark: { src: '/brands/mtn-momo.png', width: 96, height: 96 },
    logo: { src: '/brands/partner-mtn-momo.png', width: 169, height: 169 },
  },
  {
    key: 'airtel',
    name: 'Airtel Money',
    role: 'mobileMoney',
    side: 'in',
    mark: { src: '/brands/airtel-money.png', width: 83, height: 112 },
    logo: { src: '/brands/partner-airtel-money.png', width: 142, height: 192 },
  },
  {
    key: 'bk',
    name: 'Bank of Kigali',
    role: 'bank',
    side: 'in',
    // The full logo is too wide to read in a small box; there, the bank's own round mark.
    logo: { src: '/brands/partner-bk.png', width: 604, height: 96 },
    logoSquare: { src: '/brands/partner-bk-icon.png', width: 192, height: 192 },
  },
  {
    key: 'mocapital',
    name: 'MO Capital',
    role: 'sharesBonds',
    side: 'out',
    logo: { src: '/brands/partner-mo-capital.png', width: 342, height: 160 },
  },
  {
    key: 'rnit',
    name: 'RNIT',
    role: 'funds',
    side: 'out',
    logo: { src: '/brands/partner-rnit.png', width: 283, height: 192 },
  },
  {
    key: 'ticqet',
    name: 'Ticqet',
    role: 'tickets',
    side: 'out',
    logo: { src: '/brands/partner-ticqet.png', width: 560, height: 112 },
  },
];
