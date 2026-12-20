import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { BlogPost } from '@/components/pages/BlogPost';
import { POSTS } from '@/content/pages/blog';
import type { Locale } from '@/i18n/routing';

/** Only the four posts exist; any other slug is a 404 (static export). */
export const dynamicParams = false;

/** Run once per locale the layout generates: every post in every language (R97). */
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.id }));
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = POSTS.find((p) => p.id === slug);
  if (!post) notFound();
  return <BlogPost locale={locale as Locale} id={post.id} />;
}
