import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalPage } from '@/components/legal/LegalPage';
import { privacy } from '@/content/legal/privacy';
import type { Locale } from '@/i18n/routing';
import { metadataFor } from '@/lib/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor(locale, 'privacy');
}

/** The privacy notice, the consent checkbox's target (R84). The layout has checked the locale. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPage doc={privacy[locale as Locale]} locale={locale as Locale} />;
}
