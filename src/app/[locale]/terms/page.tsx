import { getTranslations, setRequestLocale } from 'next-intl/server';

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('terms');
  return (
    <article>
      <h1>{t('title')}</h1>
      <p>{t('stub')}</p>
    </article>
  );
}
