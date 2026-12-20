import { withBase } from '@/lib/base-path';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import { Picture } from '@/components/ui/Picture';
import { blog, POSTS, type PostId } from '@/content/pages/blog';
import { POST_BODIES, readingMinutes, type Block } from '@/content/pages/posts';
import type { Locale } from '@/i18n/routing';
import { fill } from '@/lib/fill';
import { formatRwf } from '@/lib/format';
import { PostCard, PostMeta } from './PostCard';

/** One block of a post, its {amounts} written the way the page's language writes francs. */
function BlockView({ block, amounts }: { block: Block; amounts: Record<string, React.ReactNode> }) {
  const text = (s: string) => fill(s, amounts);
  if ('h' in block) {
    return (
      <h2 className="text-card mt-12 font-bold [font-stretch:82%] text-balance text-ink">
        {block.h}
      </h2>
    );
  }
  if ('p' in block) return <p className="mt-5 first:mt-0">{text(block.p)}</p>;
  const List = 'list' in block ? 'ul' : 'ol';
  const items = 'list' in block ? block.list : block.steps;
  return (
    <List
      className={`mt-5 flex flex-col gap-3 pl-6 ${List === 'ul' ? 'list-disc marker:text-green-600' : 'list-decimal marker:font-semibold marker:text-ink'}`}
    >
      {items.map((item) => (
        <li key={item} className="pl-1">
          {text(item)}
        </li>
      ))}
    </List>
  );
}

/**
 * A blog post (R97). Daniel: "yes, write the four blog posts". The way back to the blog, the topic,
 * date and reading time, the title and summary at a reading measure, the photo a little wider, the
 * post, then the other three.
 */
export function BlogPost({ locale, id }: { locale: Locale; id: PostId }) {
  const c = blog[locale];
  const post = POSTS.find((p) => p.id === id)!;
  const { body: bodies, amounts } = POST_BODIES[id];
  const body: Block[] = bodies[locale];
  const money = Object.fromEntries(
    Object.entries(amounts as Record<string, number>).map(([k, n]) => [
      k,
      <span key={k} className="whitespace-nowrap">
        {formatRwf(n, locale)}
      </span>,
    ]),
  );
  const copy = c.posts[id];
  const reading = fill(c.post.readingTime, { n: readingMinutes(body) });

  return (
    <div className="rail section-pad !pt-[calc(var(--nav-h)+clamp(32px,6vw,72px))]">
      <article>
        <header className="mx-auto max-w-[42rem]">
          <a
            href={withBase(`/${locale}/blog/`)}
            className="text-ui focus-ring inline-flex items-center gap-2 rounded-sm font-medium text-ink decoration-green-500 decoration-2 underline-offset-4 hover:underline"
          >
            <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            {c.post.back}
          </a>
          <p
            data-post-meta=""
            className="text-small mt-10 flex flex-wrap items-center gap-x-2 text-muted"
          >
            <PostMeta post={post} locale={locale} extra={reading} />
          </p>
          <h1 className="text-section mt-3 text-balance text-ink">{copy.title}</h1>
          <p className="text-lead mt-5 text-body">{copy.summary}</p>
        </header>
        <div
          data-post-hero=""
          className="relative mx-auto mt-10 aspect-[3/2] max-w-[56rem] overflow-hidden rounded-2xl bg-green-950 sm:aspect-[16/9]"
        >
          <Picture
            name={post.image}
            alt=""
            priority
            sizes="(min-width: 1024px) 896px, 92vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div
          data-post-body=""
          className="text-body-fluid mx-auto mt-12 max-w-[42rem] leading-[1.7] text-pretty text-body"
        >
          {body.map((block, i) => (
            <BlockView key={i} block={block} amounts={money} />
          ))}
        </div>
      </article>

      <section
        data-more=""
        aria-labelledby="more-posts"
        className="mt-[clamp(64px,10vw,112px)] border-t border-line pt-10"
      >
        <h2 id="more-posts" className="text-card font-bold [font-stretch:82%] text-ink">
          {c.post.more}
        </h2>
        <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.filter((p) => p.id !== id).map((p) => (
            <PostCard key={p.id} post={p} locale={locale} heading="h3" />
          ))}
        </ul>
      </section>
    </div>
  );
}
