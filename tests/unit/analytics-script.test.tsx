import { renderToStaticMarkup as html } from 'react-dom/server';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { AnalyticsScript } from '@/components/AnalyticsScript';

const original = { ...process.env };
beforeEach(() => {
  delete process.env.NEXT_PUBLIC_ANALYTICS_SRC;
});
afterEach(() => {
  process.env = { ...original };
});

it('renders nothing when the env var is unset', () => {
  expect(html(<AnalyticsScript />)).toBe('');
});

it('renders a deferred script for the site domain when given an https URL', () => {
  process.env.NEXT_PUBLIC_ANALYTICS_SRC = 'https://plausible.io/js/script.js';
  const out = html(<AnalyticsScript />);
  expect(out).toContain('src="https://plausible.io/js/script.js"');
  expect(out).toContain('data-domain="lynk.example"');
  expect(out).toContain('defer');
});

it.each([
  'javascript:alert(1)',
  'http://plausible.io/js/script.js',
  'not a url',
  '//evil.test/x.js',
])('renders nothing for %s', (src) => {
  process.env.NEXT_PUBLIC_ANALYTICS_SRC = src;
  expect(html(<AnalyticsScript />)).toBe('');
});
