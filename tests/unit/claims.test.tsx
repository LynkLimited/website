import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { claims, type ClaimFlags } from '@/content/claims';
import { Gate } from '@/components/Gate';

it('ships every claim switched off, with two named exceptions: appStores, partnerLogos', () => {
  // R56: Daniel turned appStores on on 19 Dec 2026 ("assume that the app is already built"), with
  // store links that are "#" for now. R98: "all of them should have their logos". R106, 21 Dec
  // 2026: "hide the partners section", so partnerNames is off and the list is gone; partnerLogos
  // stays on, so switching partnerNames back brings the list back as it was.
  // These are the only flags allowed to ship true.
  const { appStores, partnerLogos, ...rest } = claims;
  expect(appStores).toBe(true);
  expect(partnerLogos).toBe(true);
  expect(claims.partnerNames).toBe(false);
  expect(Object.keys(rest).length).toBeGreaterThan(0);
  expect(Object.values(rest).every((v) => v === false)).toBe(true);
});

it('hides gated content when the flag is false and shows it when true', () => {
  const off = { ...claims } as ClaimFlags;
  const on = { ...claims, licensedPartners: true };
  expect(
    html(
      <Gate claim="licensedPartners" flags={off}>
        X
      </Gate>,
    ),
  ).toBe('');
  expect(
    html(
      <Gate claim="licensedPartners" flags={on}>
        X
      </Gate>,
    ),
  ).toBe('X');
});

it('defaults to the shipped flags, so gated content is hidden', () => {
  expect(html(<Gate claim="fundPartner">X</Gate>)).toBe('');
});
