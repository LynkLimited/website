import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { expect, it } from 'vitest';
import { WaitlistForm } from '@/components/waitlist/WaitlistForm';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import rw from '../../messages/rw.json';

const catalogues = { en, fr, rw };

it.each(['en', 'fr', 'rw'] as const)('%s consent line links to the privacy notice', (locale) => {
  const out = html(
    <NextIntlClientProvider locale={locale} messages={catalogues[locale]}>
      <WaitlistForm source="hero" mode={{ mode: 'disconnected' }} />
    </NextIntlClientProvider>,
  );
  expect(out).toContain(`href="/${locale}/privacy/"`);
  expect(out).not.toContain('&lt;link');
  expect(out).not.toContain('<link>');
});
