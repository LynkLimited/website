import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalPage } from '@/components/legal/LegalPage';
import { terms } from '@/content/legal/terms';
import type { Locale } from '@/i18n/routing';
import { metadataFor } from '@/lib/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor(locale, 'terms');
}

/** The terms of use for the site and the waitlist (R84). The layout has checked the locale. */
export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage doc={terms[locale as Locale]} locale={locale as Locale} />;
}
