import { useTranslations } from 'next-intl';
import { FlagRW } from '@/components/brand/FlagRW';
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
      className="relative !pt-[calc(var(--nav-h)+16px)] !pb-12 lg:!pt-[calc(var(--nav-h)+48px)] lg:!pb-24 lg:[@media(max-height:800px)]:!pt-[calc(var(--nav-h)+24px)]"
    >
      {/*
        Short desktop screens (1024x768, 1280x800) give up 24px above the pill rather than the gaps
        between the promise and the form, so the French sign-up button stays in the first screen.
      */}
      {/* Desktop only: on phones the dots would sit behind the headline and the lead. */}
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 -z-10 hidden lg:block"
      />
      {/*
        Two groups, not four equal items: the promise (pill, h1, lead) sits tight, with more air
        before the action (the form).
      */}
      <div className="hero-intro grid gap-x-12 gap-y-0 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_1fr] lg:items-start">
        <div data-intro="0" className="lg:col-start-1">
          <Pill href="#how-it-works" linkLabel={t('hero.pillLink')} icon={<FlagRW size={20} />}>
            {t('hero.pill')}
          </Pill>
        </div>
        <TwoToneHeading
          as="h1"
          id="top-title"
          lead={t('hero.title')}
          rest={t('hero.titleMuted')}
          className="mt-6 lg:col-start-1"
        />
        <p className="hero-lead text-lead mt-5 max-w-[34rem] text-body lg:col-start-1">
          {t('hero.lead')}
        </p>
        <div data-intro="1" className="mt-8 flex flex-col gap-3 lg:col-start-1 lg:mt-10">
          <WaitlistForm source="hero" mode={mode} />
          {/*
            The official marks, used pending written permission (spec §17, docs/assets.md).
            Plain same-origin files with fixed sizes; screen readers hear one sentence:
            "Pay with" + "MTN MoMo" + "and" + "Airtel Money".
          */}
          <p className="pay-line text-small flex items-center gap-3 text-muted">
            <span>{t('hero.payWith')}</span>
            {/* One white pill for both marks, like the hero pill and the +250 chip. */}
            <span className="inline-flex h-9 items-center gap-2.5 rounded-full border border-line bg-white px-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img
                src="/brands/mtn-momo.png"
                alt={t('hero.payMomo')}
                width={24}
                height={24}
                decoding="async"
                className="h-6 w-6"
              />
              <span aria-hidden="true" className="h-4 w-px bg-line" />
              <span className="sr-only">{t('hero.payAnd')}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img
                src="/brands/airtel-money.png"
                alt={t('hero.payAirtel')}
                width={21}
                height={28}
                decoding="async"
                className="h-7 w-auto"
              />
            </span>
          </p>
        </div>
        <div
          data-intro="2"
          className="relative mt-10 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:self-center"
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
