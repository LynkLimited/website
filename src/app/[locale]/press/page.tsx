import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PressRoom } from '@/components/pages/PressRoom';
import type { Locale } from '@/i18n/routing';
import { metadataFor } from '@/lib/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor(locale, 'press');
}

/** The press page (R96). The layout has checked the locale. */
export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PressRoom locale={locale as Locale} />;
}
