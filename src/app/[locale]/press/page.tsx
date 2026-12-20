import { setRequestLocale } from 'next-intl/server';
import { PressRoom } from '@/components/pages/PressRoom';
import type { Locale } from '@/i18n/routing';

/** The press page (R96). The layout has checked the locale. */
export default async function PressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PressRoom locale={locale as Locale} />;
}
