import { withBase } from '@/lib/base-path';
import { Picture } from '@/components/ui/Picture';
import { blog, postHref, type POSTS } from '@/content/pages/blog';
import type { Locale } from '@/i18n/routing';
import { formatDate } from '@/lib/format';

/** The line above a post's title: its topic in green, then the date, then anything else given. */
export function PostMeta({
  post,
  locale,
  extra,
}: {
  post: (typeof POSTS)[number];
  locale: Locale;
  extra?: React.ReactNode;
}) {
  return (
    <>
      <span data-post-topic="" className="font-medium text-green-700">
        {blog[locale].topics[post.topic]}
      </span>
      <span aria-hidden="true">·</span>
      <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
      {extra ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{extra}</span>
        </>
      ) : null}
    </>
  );
}

/**
 * One post in a list (R96, R97): photo, topic and date, title, summary. The whole card is one link,
 * its title stretched over it; the photo zooms a touch under a mouse (R93, data-card). Featured is
 * the blog's newest, large, its photo beside its words from 1024px. `heading` keeps the outline
 * right: h2 on the blog, h3 under "More from the blog".
 */
export function PostCard({
  post,
  locale,
  featured = false,
  heading: Heading = 'h2',
}: {
  post: (typeof POSTS)[number];
  locale: Locale;
  featured?: boolean;
  heading?: 'h2' | 'h3';
}) {
  const copy = blog[locale].posts[post.id];
  return (
    <li
      data-post=""
      data-featured={featured ? '' : undefined}
      data-card=""
      className={`group relative ${featured ? 'sm:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-14' : ''}`}
    >
      <div
        data-card-photo=""
        className={`relative overflow-hidden rounded-2xl bg-green-950 ${featured ? 'aspect-[16/10]' : 'aspect-[3/2]'}`}
      >
        <Picture
          name={post.image}
          alt=""
          sizes={
            featured
              ? '(min-width: 1280px) 680px, (min-width: 1024px) 56vw, 92vw'
              : '(min-width: 1280px) 380px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw'
          }
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className={featured ? 'mt-6 lg:mt-0' : 'mt-5'}>
        <p className="text-small flex flex-wrap items-center gap-x-2 text-muted">
          <PostMeta post={post} locale={locale} />
        </p>
        <Heading
          className={`mt-2 font-bold [font-stretch:82%] text-ink ${featured ? 'text-card lg:text-[2rem] lg:leading-[1.15]' : 'text-card'}`}
        >
          <a
            href={withBase(postHref(locale, post.id))}
            className="focus-ring rounded-sm decoration-green-500 decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
          >
            {copy.title}
          </a>
        </Heading>
        <p className="text-body-fluid mt-3 text-body">{copy.summary}</p>
      </div>
    </li>
  );
}
