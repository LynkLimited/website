import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AnalyticsScript } from '@/components/AnalyticsScript';
import { ScrollProgress } from '@/components/nav/ScrollProgress';
import { SiteNav } from '@/components/nav/SiteNav';
import { Footer } from '@/components/sections/Footer';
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
          className="sr-only focus:not-sr-only focus:fixed focus:top-1.5 focus:left-3 focus:z-(--z-skip) focus:rounded-lg focus:bg-green-950 focus:px-4 focus:py-3 focus:text-[0.875rem] focus:leading-5 focus:font-medium focus:text-white focus:shadow-[0_2px_8px_hsl(var(--ink)/0.16)] focus-ring"
        >
          {nav('skip')}
        </a>
        <SiteNav locale={locale} />
        <ScrollProgress />
        <NextIntlClientProvider>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </NextIntlClientProvider>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
