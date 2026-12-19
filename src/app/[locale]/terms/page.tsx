import { getTranslations, setRequestLocale } from 'next-intl/server';

/** Laid out like the privacy notice: in the rail, clear of the nav. */
export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('terms');
  return (
    <article className="rail section-pad min-h-dvh !pt-[calc(var(--nav-h)+clamp(40px,8vw,96px))]">
      <div className="mx-auto max-w-[36rem]">
        <h1 className="text-section font-medium text-ink">{t('title')}</h1>
        <p className="text-small mt-5 inline-block rounded-lg border border-line bg-white px-3.5 py-2.5 text-muted">
          {t('stub')}
        </p>
      </div>
    </article>
  );
}
