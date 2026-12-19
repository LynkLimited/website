import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { LanguageRow } from '@/components/nav/LanguageSwitch';

it('shows every language as a link under a visible label, with no disclosure', () => {
  const out = html(<LanguageRow locale="fr" label="Langue" suffix="" />);
  const labelId = out.match(/<p id="([^"]+)"[^>]*>Langue<\/p>/)![1];
  expect(out).toContain(`<ul aria-labelledby="${labelId}"`);
  expect(out).not.toContain('<button');
  expect(out).not.toMatch(/\shidden(=|\s|>)/);
  // The name sits in a span since R87 (the hover line); the link's text is what counts.
  const links = out.match(/<a [^>]*>.*?<\/a>/g) ?? [];
  expect(links.map((a) => a.replace(/<[^>]+>/g, ''))).toEqual([
    'English',
    'Ikinyarwanda',
    'Français',
  ]);
});

it('links to the same page in each language, each named in its own language', () => {
  const out = html(<LanguageRow locale="rw" label="Ururimi" suffix="privacy/" />);
  const tags = out.match(/<a [^>]*>/g) ?? [];
  expect(tags).toHaveLength(3);
  ['en', 'rw', 'fr'].forEach((l, i) => {
    expect(tags[i]).toContain(`href="/${l}/privacy/"`);
    expect(tags[i]).toContain(` lang="${l}"`);
    expect(tags[i]).toContain(`hrefLang="${l}"`);
  });
});

it('marks only the current language', () => {
  const out = html(<LanguageRow locale="en" label="Language" suffix="" />);
  const current = out.match(/<a [^>]*aria-current="true"[^>]*>.*?<\/a>/g) ?? [];
  expect(current).toHaveLength(1);
  expect(current[0]).toContain('English');
});
