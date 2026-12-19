import { createElement } from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SecurityCards, type SecurityItem } from '@/components/sections/SecurityCards';
import { claims, type ClaimFlags } from '@/content/claims';

const items: SecurityItem[] = [
  { key: 'yourName', title: 'Your money, your name', body: 'a' },
  { key: 'licensed', title: 'Licensed partners', body: 'b', claim: 'licensedPartners' },
  { key: 'dataInRwanda', title: 'Data stays in Rwanda', body: 'c', claim: 'dataInRwanda' },
  { key: 'locked', title: 'Locked to you', body: 'd' },
];
const count = (out: string) => out.match(/<article/g)?.length ?? 0;

it('shows only the two cards that are true today with the v1 flags (Task 12)', () => {
  const out = html(createElement(SecurityCards, { items, flags: claims }));
  expect(count(out)).toBe(2);
  expect(out).toContain('Your money, your name');
  expect(out).toContain('Locked to you');
  expect(out).not.toContain('Licensed partners');
  expect(out).not.toContain('Data stays in Rwanda');
});

it('shows all four once every claim is signed off', () => {
  const all = Object.fromEntries(Object.keys(claims).map((k) => [k, true])) as ClaimFlags;
  expect(count(html(createElement(SecurityCards, { items, flags: all })))).toBe(4);
});
