import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';

/** The class list of the first element in `out`. */
const classes = (out: string) => out.match(/class="([^"]*)"/)![1].split(/\s+/);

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

it('gives each size its own padding and a minimum height, so a long label can wrap', () => {
  const lg = classes(html(<Button>Go</Button>));
  expect(lg).toEqual(expect.arrayContaining(['min-h-12', 'px-5', 'py-3']));
  const md = classes(html(<Button size="md">Go</Button>));
  expect(md).toEqual(expect.arrayContaining(['min-h-11', 'px-5', 'py-2.5']));
  for (const c of [...lg, ...md]) expect(c).not.toMatch(/^(lg:)?h-\d/);
});

it('has a small size: 36px to see, 44px to hit, at the UI text size', () => {
  const sm = classes(
    html(
      <Button href="#x" size="sm">
        Join
      </Button>,
    ),
  );
  expect(sm).toEqual(
    expect.arrayContaining([
      'h-9',
      'px-4',
      'text-ui',
      'relative',
      'after:absolute',
      'after:inset-x-0',
      'after:-inset-y-1',
    ]),
  );
  // Only the size sets the padding: no base px-5 competing with px-4.
  expect(sm).not.toContain('px-5');
});

it('gives the secondary button a hover in both tones, and every button disabled and busy states', () => {
  expect(classes(html(<Button variant="secondary">Go</Button>))).toContain('hover:bg-ink/[.04]');
  expect(
    classes(
      html(
        <Button variant="secondary" tone="dark">
          Go
        </Button>,
      ),
    ),
  ).toContain('hover:bg-white/10');
  const base = classes(html(<Button>Go</Button>));
  expect(base).toEqual(
    expect.arrayContaining([
      'disabled:pointer-events-none',
      'disabled:not-aria-busy:opacity-50',
      'aria-busy:cursor-progress',
      'active:scale-[.99]',
      // Daniel: "update the button for the waitlist": a bold pill, like the chips around it.
      'rounded-full',
      'font-semibold',
    ]),
  );
  expect(base).not.toContain('active:scale-[.98]');
  expect(base).not.toContain('rounded-lg');
});

it('gives dark and darker sections a light focus ring variable, default none', () => {
  for (const tone of ['dark', 'darker'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).toContain(
      '--focus-ring:hsl(var(--green-300))',
    );
  }
  expect(html(<Section id="a" labelledBy="b" />)).not.toContain('--focus-ring');
});

it('quiets the rules on dark and darker sections, and leaves light ones on the page rule', () => {
  for (const tone of ['dark', 'darker'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).toContain(
      '[--rule:hsl(var(--green-50)/0.1)]',
    );
  }
  for (const tone of ['default', 'tint'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).not.toContain('--rule');
  }
});

it('has a subtle grey surface beside light, mint and the two greens (Daniel: "vary the color")', () => {
  expect(html(<Section id="a" labelledBy="b" tone="mist" />)).toContain('bg-surface');
  expect(html(<Section id="a" labelledBy="b" tone="tint" />)).toContain('bg-green-50');
});

it('marks dark and darker sections as dark surfaces for the nav, and no others', () => {
  for (const tone of ['dark', 'darker'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).toContain('data-surface="dark"');
  }
  for (const tone of ['default', 'tint', 'mist'] as const) {
    expect(html(<Section id="a" labelledBy="b" tone={tone} />)).not.toContain('data-surface');
  }
});

it('resets the focus ring inside white cards, so a card on a dark section keeps a 5:1 ring', () => {
  // Dark sections set --focus-ring to green-300, which is about 1.6:1 on white (ledger, Task 4).
  expect(html(<Card />)).toContain('[--focus-ring:hsl(var(--green-700))]');
  expect(html(<Card />)).toContain('bg-white');
});
