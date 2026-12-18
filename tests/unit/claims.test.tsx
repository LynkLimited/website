import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { claims, type ClaimFlags } from '@/content/claims';
import { Gate } from '@/components/Gate';

it('ships every claim switched off', () => {
  expect(Object.values(claims).every((v) => v === false)).toBe(true);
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
