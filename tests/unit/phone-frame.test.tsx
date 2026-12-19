import { expect, it } from 'vitest';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { PhoneFrame } from '@/components/ui/PhoneFrame';

it('wraps mockup content so it is inert and hidden from assistive tech', () => {
  const out = html(
    <PhoneFrame label="Home screen">
      <button>tap</button>
    </PhoneFrame>,
  );
  expect(out).toContain('<figcaption class="sr-only">Home screen</figcaption>');
  expect(out).toMatch(/<div data-mockup="true" inert="" aria-hidden="true"><button>/);
});
