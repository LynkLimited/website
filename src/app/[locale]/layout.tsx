import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AnalyticsScript } from '@/components/AnalyticsScript';
import { Logo } from '@/components/brand/Logo';
import { routing } from '@/i18n/routing';
import { satoshi } from '../fonts';
import '@/styles/globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const nav = await getTranslations('nav');

  return (
    <html lang={locale}>
      <body className={`${satoshi.variable} font-sans bg-bg text-body`}>
        <AnalyticsScript />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-green-500 focus:px-4 focus:py-3 focus:font-medium focus:text-green-950"
        >
          {nav('skip')}
        </a>
        {/* Temporary header until the real nav (Task 5) replaces it. */}
        <header className="border-b border-line px-5 py-4">
          <Logo variant="onLight" />
        </header>
        <NextIntlClientProvider>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
