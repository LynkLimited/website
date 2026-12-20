import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { BlogIndex } from '@/components/pages/BlogIndex';
import type { Locale } from '@/i18n/routing';
import { metadataFor } from '@/lib/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor(locale, 'blog');
}

/** The blog (R96). The layout has checked the locale. */
export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BlogIndex locale={locale as Locale} />;
}
