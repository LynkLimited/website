import { Picture } from '@/components/ui/Picture';
import { blog, POST_HREF, POSTS } from '@/content/pages/blog';
import type { Locale } from '@/i18n/routing';
import { formatDate } from '@/lib/format';
import { PageFrame } from './PageFrame';

/**
 * The blog (R96): the newest post large, photo beside its words from 1024px, then the rest in a
 * grid. Each post is one link, its title stretched over the card; the photo zooms a touch under a
 * mouse, as the bento's do (R93, data-card).
 */
export function BlogIndex({ locale }: { locale: Locale }) {
  const c = blog[locale];
  return (
    <PageFrame title={c.title} lead={c.lead}>
      <ul aria-label={c.list} className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((p, i) => {
          const featured = i === 0;
          const copy = c.posts[p.id];
          return (
            <li
              key={p.id}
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
                  name={p.image}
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
                  <span data-post-topic="" className="font-medium text-green-700">
                    {c.topics[p.topic]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={p.date}>{formatDate(p.date, locale)}</time>
                </p>
                <h2
                  className={`mt-2 font-bold [font-stretch:82%] text-ink ${featured ? 'text-card lg:text-[2rem] lg:leading-[1.15]' : 'text-card'}`}
                >
                  <a
                    href={POST_HREF}
                    className="focus-ring rounded-sm decoration-green-500 decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
                  >
                    {copy.title}
                  </a>
                </h2>
                <p className="text-body-fluid mt-3 text-body">{copy.summary}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </PageFrame>
  );
}
