import { withBase } from '@/lib/base-path';
import { Fragment, type ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { LEGAL_UPDATED, type LegalBlock, type LegalDoc } from '@/content/legal/types';
import { site } from '@/content/site';
import type { Locale } from '@/i18n/routing';
import { formatDate } from '@/lib/format';

const linkClass = 'focus-ring font-medium text-ink underline underline-offset-2';

/**
 * Turns a document's link tokens ({email}, {phone}, {address}, {privacy}, {terms}) into links.
 * An unknown token fails the build rather than reach the page as braces.
 */
function fill(text: string, links: Record<string, ReactNode>): ReactNode[] {
  return text.split(/\{(\w+)\}/g).map((part, i) => {
    if (i % 2 === 0) return part;
    if (!(part in links)) throw new Error(`Unknown link token {${part}} in a legal document`);
    return <Fragment key={i}>{links[part]}</Fragment>;
  });
}

/**
 * The privacy notice and the terms (R84): title, date, summary, a list of the sections, then the
 * sections, in the rail and clear of the nav at a 576px (≈71ch) measure. The text comes from
 * src/content/legal; contact details from site.ts.
 */
export async function LegalPage({ doc, locale }: { doc: LegalDoc; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'legal' });
  const home = withBase(`/${locale}/`);
  const links: Record<string, ReactNode> = {
    email: (
      <a href={`mailto:${site.contactEmail}`} translate="no" className={linkClass}>
        {site.contactEmail}
      </a>
    ),
    phone: (
      <a
        href={`tel:${site.contactPhone.replace(/\s/g, '')}`}
        translate="no"
        className={`${linkClass} whitespace-nowrap`}
      >
        {site.contactPhone}
      </a>
    ),
    address: <span translate="no">{site.address.join(' ')}</span>,
    privacy: (
      <a href={`${home}privacy/`} className={linkClass}>
        {t('privacy')}
      </a>
    ),
    terms: (
      <a href={`${home}terms/`} className={linkClass}>
        {t('terms')}
      </a>
    ),
  };
  // "Last updated {date}": the date is a <time>, so it is split out of the sentence around it.
  const [beforeDate, afterDate] = (t.raw('updated') as string).split('{date}');
  const block = (b: LegalBlock, key: number) =>
    typeof b === 'string' ? (
      <p key={key}>{fill(b, links)}</p>
    ) : (
      <ul key={key} className="flex list-disc flex-col gap-2 pl-5 marker:text-muted">
        {b.list.map((item, i) => (
          <li key={i} className="pl-1">
            {fill(item, links)}
          </li>
        ))}
      </ul>
    );

  return (
    <article className="rail section-pad min-h-dvh !pt-[calc(var(--nav-h)+clamp(40px,8vw,96px))]">
      <div className="mx-auto max-w-[36rem]">
        <header>
          <h1 className="text-section text-ink">{doc.title}</h1>
          <p className="text-small mt-4 text-muted">
            {beforeDate}
            <time dateTime={LEGAL_UPDATED}>{formatDate(LEGAL_UPDATED, locale)}</time>
            {afterDate}
          </p>
          <p className="text-body-fluid mt-8 text-body">{fill(doc.summary, links)}</p>
        </header>

        <nav aria-labelledby="legal-contents" className="mt-10 border-y border-line py-6">
          <p id="legal-contents" className="text-small font-medium text-ink">
            {t('contents')}
          </p>
          {/* One column on a phone; two from 640px, read down then across. */}
          <ol className="text-small mt-3 sm:columns-2 sm:gap-x-10">
            {doc.sections.map((s) => (
              <li key={s.id} className="break-inside-avoid pb-2">
                <a href={`#${s.id}`} className="focus-ring rounded-sm text-body">
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {doc.sections.map((s) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-title`}
            className="mt-[clamp(40px,6vw,56px)] scroll-mt-[calc(var(--nav-h)+24px)]"
          >
            <h2 id={`${s.id}-title`} className="text-card font-medium text-ink">
              {s.heading}
            </h2>
            <div className="text-body-fluid mt-3 flex flex-col gap-3.5 text-body">
              {s.body.map(block)}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
