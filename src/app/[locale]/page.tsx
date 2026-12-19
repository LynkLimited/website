import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Gate } from '@/components/Gate';
import { Faq } from '@/components/sections/Faq';
import { Hero } from '@/components/sections/Hero';
import { Marquee } from '@/components/sections/Marquee';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import type { Locale } from '@/i18n/routing';
import { waitlistMode } from '@/lib/waitlist/config';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const mode = waitlistMode();

  // Placeholders: later tasks fill each section in place, keeping its id and heading id.
  const placeholder = (id: string, lead: string, rest?: string) => (
    <Section id={id} labelledBy={`${id}-title`} className="min-h-[80vh]">
      <TwoToneHeading id={`${id}-title`} lead={lead} rest={rest} className="section-head" />
    </Section>
  );

  // The hero form is the page's only form (R52): the final CTA and its second form are gone,
  // and every Join link leads to the hero.
  return (
    <>
      <Hero mode={mode} />
      <Marquee locale={locale as Locale} />
      {placeholder('features', t('bento.heading'))}
      {placeholder('circles', t('circles.heading'), t('circles.headingMuted'))}
      {placeholder('invest', t('invest.heading'))}
      {placeholder('save', t('save.heading'), t('save.headingMuted'))}
      {placeholder('go-out', t('goOut.heading'))}
      {placeholder('how-it-works', t('howItWorks.heading'))}
      {placeholder('security', t('security.heading'))}
      <Gate claim="socialProof">{placeholder('social-proof', t('socialProof.heading'))}</Gate>
      <Faq />
    </>
  );
}
