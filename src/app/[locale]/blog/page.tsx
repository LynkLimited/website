import { setRequestLocale } from 'next-intl/server';
import { BlogIndex } from '@/components/pages/BlogIndex';
import type { Locale } from '@/i18n/routing';

/** The blog (R96). The layout has checked the locale. */
export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BlogIndex locale={locale as Locale} />;
}
