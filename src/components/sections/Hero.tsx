import { MapPin } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { FlagRW } from '@/components/brand/FlagRW';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { WaitlistForm } from '@/components/waitlist/WaitlistForm';
import type { WaitlistMode } from '@/lib/waitlist/config';

/**
 * Version D with B's restraint (R58, Daniel): the brand's green-900, edge to edge and under the
 * nav, with a real Kigali evening instead of a phone mockup (R43). The white phone card is the
 * brightest thing on screen, so the eye lands on it. No pill: the kicker is plain text.
 *
 * The h1 and the lead are the LCP text: never animated. The CSS intro (globals.css) fades up
 * only the children marked data-intro: kicker, form, photo.
 */
export function Hero({ mode }: { mode: WaitlistMode }) {
  const t = useTranslations();
  return (
    <Section
      id="top"
      labelledBy="top-title"
      tone="dark"
      outerClassName="hero-surface"
      className="relative !pt-[calc(var(--nav-h)+16px)] !pb-14 lg:!pt-[calc(var(--nav-h)+48px)] lg:!pb-24 lg:[@media(max-height:800px)]:!pt-[calc(var(--nav-h)+24px)]"
    >
      {/*
        Short desktop screens (1024x768, 1280x800) give up 24px above the kicker rather than the
        gaps between the promise and the form, so the French sign-up button stays in the first
        screen. Two groups: the promise (kicker, h1, lead) sits tight, with more air before the form.
      */}
      <div className="hero-intro grid gap-x-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:items-start">
        <p
          data-intro="0"
          className="text-small inline-flex items-center gap-2 font-medium text-green-200 lg:col-start-1"
        >
          <FlagRW size={20} />
          {t('hero.pill')}
        </p>
        <TwoToneHeading
          as="h1"
          id="top-title"
          tone="dark"
          lead={t('hero.title')}
          rest={t('hero.titleMuted')}
          className="mt-5 lg:col-start-1"
        />
        <p className="hero-lead text-lead mt-5 max-w-[34rem] text-green-50/85 lg:col-start-1">
          {t('hero.lead')}
        </p>
        <div data-intro="1" className="mt-8 flex flex-col gap-4 lg:col-start-1 lg:mt-10">
          <WaitlistForm source="hero" mode={mode} tone="dark" />
          {/*
            The official marks, used pending written permission (spec §17, docs/assets.md).
            Plain same-origin files with fixed sizes; screen readers hear one sentence:
            "Pay with" + "MTN MoMo" + "and" + "Airtel Money".
          */}
          <p className="pay-line text-small flex items-center gap-3 text-green-50/80">
            <span>{t('hero.payWith')}</span>
            {/* One white pill for both marks, like the +250 chip. */}
            <span className="inline-flex h-9 items-center gap-2.5 rounded-full bg-white px-3">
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
          className="relative mt-12 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          {/* One 1px route, out of the photo toward the form (B's restraint). Desktop only. */}
          <svg
            viewBox="0 0 600 300"
            fill="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute -left-[22%] top-[58%] hidden w-[130%] overflow-visible lg:block"
          >
            <path
              d="M6 250C90 250 110 120 210 120S330 200 420 150 560 40 596 40"
              pathLength={1}
              strokeWidth="1"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="route-line stroke-green-400 opacity-50"
            />
            <circle cx="6" cy="250" r="3.5" className="fill-green-400" />
          </svg>
          {/* Inset: 4:5 beside the text from 1024px, a 16:10 band under the form below it. */}
          <div
            data-hero-photo=""
            className="relative mx-auto aspect-[16/10] w-full overflow-hidden rounded-2xl bg-green-950 lg:aspect-[4/5] lg:max-w-[30rem]"
          >
            {/*
              Phones are asked for 75vw so a 3x screen takes the 960px file, not the 1440px one,
              for a band two-fifths as tall as the photo (R70).
            */}
            <Picture
              name="hero-park25"
              alt={t('hero.photoAlt')}
              sizes="(min-width: 1024px) 480px, (min-width: 640px) 90vw, 75vw"
              priority
              className="h-full w-full object-cover object-[50%_45%]"
            />
            {/* A soft fall into the hero's own green, so the photo belongs to the page. */}
            <div
              data-photo-scrim=""
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.72),hsl(var(--green-950)/0)_48%)]"
            />
            <p
              data-photo-caption=""
              aria-hidden="true"
              className="text-small absolute bottom-3 left-4 inline-flex items-center gap-1.5 font-medium text-white/90"
            >
              <MapPin size={14} weight="fill" aria-hidden="true" />
              {t('hero.photoPlace')}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
