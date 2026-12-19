import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Gate } from '@/components/Gate';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  // Placeholders: later tasks fill each section in place, keeping its id and heading id.
  const placeholder = (id: string, lead: string, rest?: string) => (
    <Section id={id} labelledBy={`${id}-title`} className="min-h-[80vh]">
      <TwoToneHeading id={`${id}-title`} lead={lead} rest={rest} />
    </Section>
  );

  return (
    <>
      <Section id="top" labelledBy="top-title" className="min-h-[80vh]">
        <TwoToneHeading as="h1" id="top-title" lead={t('hero.title')} rest={t('hero.titleMuted')} />
      </Section>
      {placeholder('features', t('bento.heading'))}
      {placeholder('circles', t('circles.heading'), t('circles.headingMuted'))}
      {placeholder('invest', t('invest.heading'))}
      {placeholder('save', t('save.heading'), t('save.headingMuted'))}
      {placeholder('go-out', t('goOut.heading'))}
      {placeholder('how-it-works', t('howItWorks.heading'))}
      {placeholder('security', t('security.heading'))}
      <Gate claim="socialProof">{placeholder('social-proof', t('socialProof.heading'))}</Gate>
      {placeholder('faq', t('faq.heading'))}
      {placeholder('join', t('finalCta.heading'), t('finalCta.headingMuted'))}
    </>
  );
}
