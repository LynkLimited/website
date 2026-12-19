import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Gate } from '@/components/Gate';
import { Bento } from '@/components/sections/Bento';
import { Faq } from '@/components/sections/Faq';
import { Hero } from '@/components/sections/Hero';
import { Marquee } from '@/components/sections/Marquee';
import { Section, type SectionTone } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import type { Locale } from '@/i18n/routing';
import { waitlistMode } from '@/lib/waitlist/config';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const mode = waitlistMode();

  // Placeholders: later tasks fill each section in place, keeping its id, heading id and tone.
  const placeholder = (id: string, tone: SectionTone, lead: string, rest?: string) => (
    <Section id={id} labelledBy={`${id}-title`} tone={tone} className="min-h-[80vh]">
      <TwoToneHeading
        id={`${id}-title`}
        lead={lead}
        rest={rest}
        tone={tone === 'dark' || tone === 'darker' ? 'dark' : 'light'}
        className="section-head"
      />
    </Section>
  );

  // The hero form is the page's only form (R52): the final CTA and its second form are gone,
  // and every Join link leads to the hero.
  //
  // Surfaces (Daniel: "vary the color... add subtle gray, add dark shade"), no two neighbours
  // alike: green hero, sun marquee, then light, grey, deep green, light, mint, grey, green,
  // light FAQ (its questions sit in mint boxes), and the deep green footer.
  return (
    <>
      <Hero mode={mode} />
      <Marquee locale={locale as Locale} />
      <Bento />
      {placeholder('circles', 'mist', t('circles.heading'), t('circles.headingMuted'))}
      {placeholder('invest', 'darker', t('invest.heading'))}
      {placeholder('save', 'default', t('save.heading'), t('save.headingMuted'))}
      {placeholder('go-out', 'tint', t('goOut.heading'))}
      {placeholder('how-it-works', 'mist', t('howItWorks.heading'))}
      {placeholder('security', 'dark', t('security.heading'))}
      <Gate claim="socialProof">
        {placeholder('social-proof', 'mist', t('socialProof.heading'))}
      </Gate>
      <Faq />
    </>
  );
}
