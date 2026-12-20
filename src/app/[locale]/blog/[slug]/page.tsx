import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { BlogPost } from '@/components/pages/BlogPost';
import { JsonLd } from '@/components/seo/JsonLd';
import { POSTS } from '@/content/pages/blog';
import type { Locale } from '@/i18n/routing';
import { postJsonLd } from '@/lib/seo/json-ld';
import { metadataFor } from '@/lib/seo/metadata';
import { sharePage } from '@/lib/seo/pages';

/** Only the four posts exist; any other slug is a 404 (static export). */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  return metadataFor(locale, `blog-${slug}`);
}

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
  return (
    <>
      <JsonLd data={postJsonLd(sharePage(locale as Locale, `blog-${post.id}`))} />
      <BlogPost locale={locale as Locale} id={post.id} />
    </>
  );
}
