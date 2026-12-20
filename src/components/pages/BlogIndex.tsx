import { blog, POSTS } from '@/content/pages/blog';
import type { Locale } from '@/i18n/routing';
import { PageFrame } from './PageFrame';
import { PostCard } from './PostCard';

/** The blog (R96): the newest post large, then the rest in a grid, each leading to its page (R97). */
export function BlogIndex({ locale }: { locale: Locale }) {
  const c = blog[locale];
  return (
    <PageFrame title={c.title} lead={c.lead}>
      <ul aria-label={c.list} className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((p, i) => (
          <PostCard key={p.id} post={p} locale={locale} featured={i === 0} />
        ))}
      </ul>
    </PageFrame>
  );
}
