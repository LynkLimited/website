/**
 * Lynk's partners, listed in the Partners section (R99): who each is, what it does in Lynk, and
 * its logo. Named on the page under claims.partnerNames, by logo under claims.partnerLogos: both
 * ship on at Daniel's request and are launch-checklist items (claims.ts). Logo sources and hashes:
 * docs/assets.md. Add a partner here only once it has agreed.
 */

export type PartnerRole = 'mobileMoney' | 'bank' | 'sharesBonds' | 'funds' | 'tickets';
export type PartnerImg = { src: string; width: number; height: number };
export type PartnerKey = 'mtn' | 'airtel' | 'bk' | 'mocapital' | 'rnit' | 'ticqet';

export type Partner = {
  key: PartnerKey;
  /** As the partner writes it. */
  name: string;
  role: PartnerRole;
  /** The partner's own logo (R98), sized to read in a small box. */
  logo: PartnerImg;
};

export const PARTNERS: readonly Partner[] = [
  {
    key: 'mtn',
    name: 'MTN MoMo',
    role: 'mobileMoney',
    logo: { src: '/brands/partner-mtn-momo.png', width: 169, height: 169 },
  },
  {
    key: 'airtel',
    name: 'Airtel Money',
    role: 'mobileMoney',
    logo: { src: '/brands/partner-airtel-money.png', width: 142, height: 192 },
  },
  {
    key: 'bk',
    name: 'Bank of Kigali',
    role: 'bank',
    // The bank's own round mark: its full logo is too wide to read in a small box.
    logo: { src: '/brands/partner-bk-icon.png', width: 192, height: 192 },
  },
  {
    key: 'mocapital',
    name: 'MO Capital',
    role: 'sharesBonds',
    logo: { src: '/brands/partner-mo-capital.png', width: 342, height: 160 },
  },
  {
    key: 'rnit',
    name: 'RNIT',
    role: 'funds',
    logo: { src: '/brands/partner-rnit.png', width: 283, height: 192 },
  },
  {
    key: 'ticqet',
    name: 'Ticqet',
    role: 'tickets',
    logo: { src: '/brands/partner-ticqet.png', width: 560, height: 112 },
  },
];
