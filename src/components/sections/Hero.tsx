import { useTranslations } from 'next-intl';
import { RouteLine } from '@/components/brand/RouteLine';
import { HomeScreen } from '@/components/mockups/HomeScreen';
import { PhoneFrame } from '@/components/ui/PhoneFrame';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { WaitlistForm } from '@/components/waitlist/WaitlistForm';
import type { WaitlistMode } from '@/lib/waitlist/config';

/**
 * The h1 and the lead are the LCP element: they are never animated. The CSS intro
 * (globals.css) fades up only the children marked data-intro: pill, form, phone.
 */
export function Hero({ mode }: { mode: WaitlistMode }) {
  const t = useTranslations();
  return (
    <Section
      id="top"
      labelledBy="top-title"
      className="relative !pt-[calc(var(--nav-h)+16px)] !pb-12 lg:!pt-[calc(var(--nav-h)+48px)] lg:!pb-24"
    >
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 -z-10 opacity-70"
      />
      <div className="hero-intro grid gap-x-12 gap-y-4 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_1fr] lg:items-start">
        <div data-intro="0" className="lg:col-start-1">
          <Pill href="#how-it-works" linkLabel={t('hero.pillLink')}>
            {t('hero.pill')}
          </Pill>
        </div>
        <TwoToneHeading
          as="h1"
          id="top-title"
          lead={t('hero.title')}
          rest={t('hero.titleMuted')}
          className="lg:col-start-1"
        />
        <p className="hero-lead text-body max-w-[34rem] text-muted lg:col-start-1">
          {t('hero.lead')}
        </p>
        <div data-intro="1" className="flex flex-col gap-3 lg:col-start-1">
          <WaitlistForm source="hero" mode={mode} />
          <p className="pay-line text-small text-muted">{t('hero.pay')}</p>
        </div>
        <div
          data-intro="2"
          className="relative mt-6 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          <RouteLine className="absolute inset-x-0 top-1/3 -z-10 h-auto w-full" />
          <div className="mx-auto w-[70%] max-w-[340px]">
            <PhoneFrame label={t('mockups.home.label')}>
              <HomeScreen />
            </PhoneFrame>
          </div>
        </div>
      </div>
    </Section>
  );
}
