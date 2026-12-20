import { withBase } from '@/lib/base-path';
import { ArrowRight } from '@phosphor-icons/react/ssr';
import { press, RELEASE_HREF, RELEASES } from '@/content/pages/press';
import type { Locale } from '@/i18n/routing';
import { fill } from '@/lib/fill';
import { formatDate } from '@/lib/format';
import { contactLinks, inlineLink, PageFrame } from './PageFrame';

/**
 * The press page (R96): releases newest first, each a dated headline with a line of what it says,
 * beside a press contact that stays in view from 1024px and leads to the press kit.
 */
export function PressRoom({ locale }: { locale: Locale }) {
  const c = press[locale];
  const kitHref = withBase(`/${locale}/press-kit/`);
  return (
    <PageFrame
      title={c.title}
      lead={fill(c.lead, {
        kit: (
          <a href={kitHref} className={inlineLink}>
            {c.kit}
          </a>
        ),
      })}
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <ul aria-label={c.list} className="border-t border-line">
          {RELEASES.map((r) => {
            const copy = c.releases[r.id];
            return (
              <li key={r.id} data-release="" className="group relative border-b border-line py-8">
                <time dateTime={r.date} className="text-small text-muted">
                  {formatDate(r.date, locale)}
                </time>
                <h2 className="text-card mt-2 font-bold [font-stretch:82%] text-ink">
                  <a
                    href={RELEASE_HREF}
                    className="focus-ring rounded-sm decoration-green-500 decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
                  >
                    {copy.title}
                  </a>
                </h2>
                <p className="text-body-fluid mt-2 max-w-[60ch] text-body">{copy.summary}</p>
              </li>
            );
          })}
        </ul>
        <aside
          data-press-contact=""
          aria-labelledby="press-contact-title"
          className="self-start rounded-2xl bg-surface p-6 sm:p-8 lg:sticky lg:top-[calc(var(--nav-h)+24px)]"
        >
          <h2 id="press-contact-title" className="text-card font-bold [font-stretch:82%] text-ink">
            {c.contactTitle}
          </h2>
          <p className="text-body-fluid mt-3 text-body">{fill(c.contactBody, contactLinks)}</p>
          <a
            href={kitHref}
            className="focus-ring mt-6 inline-flex items-center gap-2 rounded-sm font-medium text-ink decoration-green-500 decoration-2 underline-offset-4 hover:underline"
          >
            {c.kitCta}
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </a>
        </aside>
      </div>
    </PageFrame>
  );
}
