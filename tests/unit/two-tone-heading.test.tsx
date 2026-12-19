import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

const LEAD = 'Own a piece of Rwanda.';
const REST = 'Shares in the companies you use every day, and government bonds.';

it('stacks each tone on its own line and keeps the word-reveal hook on the h2', () => {
  const out = html(<TwoToneHeading id="h" lead={LEAD} rest={REST} reveal />);
  // The colour change is always a line break: one block per tone, the muted one second.
  expect(out).toMatch(
    /^<h2 id="h"[^>]*data-reveal="words"[^>]*><span class="block">Own a piece of Rwanda\.<\/span> <span class="block [^"]*text-muted[^"]*">Shares/,
  );
  expect(out).toContain('text-section');
});

it('reads as one sentence pair, so the accessible name and a word splitter see both halves', () => {
  const out = html(<TwoToneHeading id="h" lead={LEAD} rest={REST} reveal />);
  // Only text and the two tone spans: nothing a word splitter would have to skip or could break.
  expect(out.replace(/<\/?span[^>]*>/g, '')).toMatch(/^<h2[^>]*>[^<]*<\/h2>$/);
  expect(out.replace(/<[^>]+>/g, '')).toBe(`${LEAD} ${REST}`);
});

it('renders the lead alone when there is no second tone', () => {
  const out = html(<TwoToneHeading id="h" lead={LEAD} />);
  expect(out).toMatch(/^<h2[^>]*><span class="block">Own a piece of Rwanda\.<\/span><\/h2>$/);
});

it('caps section headings at 17em; the h1 has no measure and is never marked for reveal', () => {
  expect(html(<TwoToneHeading lead="a" rest="b" />)).toMatch(/^<h2[^>]*class="[^"]*max-w-\[17em\]/);
  const h1 = html(<TwoToneHeading as="h1" lead="a" rest="b" />);
  expect(h1).not.toContain('data-reveal');
  expect(h1).not.toContain('max-w-');
  expect(h1).toMatch(/^<h1[^>]*class="[^"]*text-hero/);
});

it('puts the second tone in green-50 at 65% on dark tones, under a white lead', () => {
  const out = html(<TwoToneHeading lead="a" rest="b" tone="dark" />);
  expect(out).toContain('text-white');
  expect(out).toContain('text-green-50/65');
  expect(out).not.toContain('text-green-200');
  expect(out).not.toContain('text-muted');
});
