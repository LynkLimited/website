import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { claims, type ClaimFlags } from '@/content/claims';
import { Gate } from '@/components/Gate';

it('ships every claim switched off, with one named exception: appStores', () => {
  // R56: Daniel turned appStores on on 19 Dec 2026 ("assume that the app is already built"), with
  // store links that are "#" for now. It is the only flag allowed to ship true.
  const { appStores, ...rest } = claims;
  expect(appStores).toBe(true);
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
