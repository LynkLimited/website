import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Gate } from '@/components/Gate';
import { MotionObserver } from '@/components/motion/MotionObserver';
import { Bento } from '@/components/sections/Bento';
import { Circles } from '@/components/sections/Circles';
import { Faq } from '@/components/sections/Faq';
import { Tickets } from '@/components/sections/Tickets';
import { Hero } from '@/components/sections/Hero';
import { Invest } from '@/components/sections/Invest';
import { Marquee } from '@/components/sections/Marquee';
import { PartnerList } from '@/components/sections/PartnerList';
import { Save } from '@/components/sections/Save';
import { Security } from '@/components/sections/Security';
import { Section, type SectionTone } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import type { Locale } from '@/i18n/routing';
import { organizationJsonLd } from '@/lib/seo/json-ld';
import { metadataFor } from '@/lib/seo/metadata';
import { waitlistMode } from '@/lib/waitlist/config';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor(locale, 'home');
}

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
  // alike: green hero, sun marquee, then light, grey, deep green, light, mint, green, light FAQ
  // (its questions sit in mint boxes), and the deep green footer. How it works is gone (R77,
  // Daniel: "We don't need that section"), and so is the partner hub (R95): after R100 put Lynk
  // in the middle of the hero, Daniel: "we can remove the section where we have links sits in
  // the middle" (R101). The partners are listed after Security.
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Hero mode={mode} />
      <Marquee locale={locale as Locale} />
      <Bento />
      <Circles />
      <Invest />
      <Save />
      <Tickets />
      <Security />
      {/* R99: the partners by name, with who each is. */}
      <Gate claim="partnerNames">
        <PartnerList />
      </Gate>
      <Gate claim="socialProof">
        {placeholder('social-proof', 'mist', t('socialProof.heading'))}
      </Gate>
      <Faq />
      {/* Plays each section's small moves as it scrolls into view (R83). */}
      <MotionObserver />
    </>
  );
}
