import { getTranslations, setRequestLocale } from 'next-intl/server';

const SECTIONS = ['collected', 'why', 'where', 'kept', 'removal'] as const;

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  return (
    <article>
      <h1>{t('title')}</h1>
      <p>{t('draft')}</p>
      {SECTIONS.map((s) => (
        <section key={s}>
          <h2>{t(`${s}Heading`)}</h2>
          <p>{t(s)}</p>
        </section>
      ))}
    </article>
  );
}
