import { setRequestLocale } from 'next-intl/server';
import { PressKit } from '@/components/pages/PressKit';
import type { Locale } from '@/i18n/routing';

/** The press kit (R96). The layout has checked the locale. */
export default async function PressKitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PressKit locale={locale as Locale} />;
}
