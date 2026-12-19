import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';

it('renders an anchor with href and a type=button button otherwise', () => {
  expect(html(<Button href="#x">Go</Button>)).toMatch(/^<a href="#x"/);
  expect(html(<Button>Go</Button>)).toMatch(/^<button type="button"/);
});

it('does not leak variant, size or tone onto the DOM element', () => {
  const out = html(
    <Button variant="secondary" tone="dark" size="md">
      Go
    </Button>,
  );
  expect(out).not.toMatch(/ (variant|size|tone)=/);
});

it('uses white text and border for the secondary button on dark tones', () => {
  const dark = html(
    <Button variant="secondary" tone="dark">
      Go
    </Button>,
  );
  expect(dark).toContain('border-white');
  expect(dark).toContain('text-white');
  expect(html(<Button variant="secondary">Go</Button>)).toContain('border-ink');
});

it('keeps the primary button identical on dark tones', () => {
  expect(html(<Button tone="dark">Go</Button>)).toContain('bg-green-500 text-green-950');
});

it('gives dark and darker sections a light focus ring variable, default none', () => {
  for (const tone of ['dark', 'darker'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).toContain(
      '--focus-ring:hsl(var(--green-300))',
    );
  }
  expect(html(<Section id="a" labelledBy="b" />)).not.toContain('--focus-ring');
});
