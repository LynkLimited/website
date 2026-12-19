import { getTranslations, setRequestLocale } from 'next-intl/server';
import { site } from '@/content/site';

const SECTIONS = ['collected', 'why', 'where', 'kept', 'removal'] as const;

/** The consent checkbox's target: set in the rail, clear of the nav, at a 576px (≈71ch) measure. */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  return (
    <article className="rail section-pad min-h-dvh !pt-[calc(var(--nav-h)+clamp(40px,8vw,96px))]">
      <div className="mx-auto max-w-[36rem]">
        <h1 className="text-section text-ink">{t('title')}</h1>
        <p className="text-small mt-5 inline-block rounded-lg border border-line bg-white px-3.5 py-2.5 text-muted">
          {t('draft')}
        </p>
        {SECTIONS.map((s) => (
          <section key={s} className="mt-[clamp(40px,6vw,56px)]">
            <h2 className="text-card font-medium text-ink">{t(`${s}Heading`)}</h2>
            <p className="text-body-fluid mt-3 text-body">
              {/* R79: how to be removed names Daniel's mailbox, from site.ts, as a link. */}
              {s === 'removal'
                ? t.rich('removal', {
                    email: site.contactEmail,
                    link: (chunks) => (
                      <a
                        href={`mailto:${site.contactEmail}`}
                        className="focus-ring font-medium text-ink underline underline-offset-2"
                      >
                        {chunks}
                      </a>
                    ),
                  })
                : t(s)}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
