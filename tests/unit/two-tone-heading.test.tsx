import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

it('renders a two-tone h2 with the word-reveal hook and a muted second half', () => {
  const out = html(
    <TwoToneHeading
      id="h"
      lead="Own a piece of Rwanda."
      rest="Shares in the companies you use every day, and government bonds."
      reveal
    />,
  );
  expect(out).toMatch(
    /^<h2 id="h"[^>]*data-reveal="words"[^>]*>Own a piece of Rwanda\. <span class="[^"]*text-muted[^"]*">Shares/,
  );
  expect(out).toContain('text-section');
});

it('never marks a heading for reveal unless asked, and uses hero sizing for h1', () => {
  const out = html(<TwoToneHeading as="h1" lead="a" rest="b" />);
  expect(out).not.toContain('data-reveal');
  expect(out).toMatch(/^<h1[^>]*class="[^"]*text-hero/);
});

it('puts the second half in green-200 on dark tones', () => {
  const out = html(<TwoToneHeading lead="a" rest="b" tone="dark" />);
  expect(out).toContain('text-green-200');
  expect(out).not.toContain('text-muted');
});
