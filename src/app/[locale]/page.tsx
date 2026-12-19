import { getTranslations, setRequestLocale } from 'next-intl/server';
import { WaitlistForm } from '@/components/waitlist/WaitlistForm';
import { waitlistMode } from '@/lib/waitlist/config';
import { Gate } from '@/components/Gate';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const mode = waitlistMode();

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
        {/* Temporary: the hero task replaces this section and keeps the form. */}
        <WaitlistForm source="hero" mode={mode} />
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
      <Section id="join" labelledBy="join-title" tone="dark">
        <TwoToneHeading
          id="join-title"
          tone="dark"
          lead={t('finalCta.heading')}
          rest={t('finalCta.headingMuted')}
        />
        {/* Temporary: the final-CTA task replaces this section and keeps the form. */}
        <WaitlistForm source="final" mode={mode} tone="dark" />
      </Section>
    </>
  );
}
