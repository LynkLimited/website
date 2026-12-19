import { Ticket, TrendUp, UsersThree } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { FlagRW } from '@/components/brand/FlagRW';
import { Picture } from '@/components/ui/Picture';
import type { ImageName } from '@/content/images';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { WaitlistForm } from '@/components/waitlist/WaitlistForm';
import type { WaitlistMode } from '@/lib/waitlist/config';

/**
 * Version D with B's restraint (R58, Daniel): the brand's green-900, edge to edge and under the
 * nav, with photographs instead of a phone mockup (R43): three moments from the lead (R74). The
 * white phone card is the brightest thing on screen, so the eye lands on it. No pill: the kicker
 * is plain text.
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
      <div className="hero-intro grid gap-x-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:items-start">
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
        <div
          data-intro="1"
          className="mt-8 flex flex-col gap-4 lg:col-start-1 lg:mt-10 lg:[@media(max-height:800px)]:mt-7"
        >
          <WaitlistForm source="hero" mode={mode} tone="dark" />
          {/*
            The official marks, used pending written permission (spec §17, docs/assets.md).
            Plain same-origin files with fixed sizes; screen readers hear one sentence:
            "Pay straight from" + "MTN MoMo" + "or" + "Airtel Money".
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
          {/*
            One 1px route, out of the photos toward the form (B's restraint). Desktop only. 113% of
            the column puts its end at about 90%: behind the photos, never past them (R74).
          */}
          <svg
            viewBox="0 0 600 300"
            fill="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute -left-[22%] top-[58%] hidden w-[113%] overflow-visible lg:block"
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
          {/*
            Three moments, in the lead's order: savings with your ikimina, Rwandan shares and bonds,
            the concerts you love (Daniel, R74). The circle is the wide group photo, so it runs
            across the top; the two below sit side by side. A 4:5 frame beside the text from
            1024px, a square under the form below it. minmax(0, …) keeps each photo's own height
            from stretching its row.
          */}
          <div
            data-hero-photo=""
            className="relative mx-auto grid aspect-square w-full max-w-[34rem] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1.15fr)_minmax(0,1fr)] gap-2 lg:aspect-[4/5] lg:max-w-[30rem] lg:gap-3"
          >
            {MOMENTS.map(({ key, image, Icon, sizes, position }, i) => (
              <figure
                key={key}
                data-moment={key}
                className={`relative overflow-hidden rounded-2xl bg-green-950 ${i === 0 ? 'col-span-2' : ''}`}
              >
                <Picture
                  name={image}
                  alt={t(`hero.photos.${key}.alt`)}
                  sizes={sizes}
                  priority={i === 0}
                  className={`absolute inset-0 h-full w-full object-cover ${position}`}
                />
                {/* A soft fall into the hero's own green: the photo belongs to the page, and its words read. */}
                <div
                  data-photo-scrim=""
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.8),hsl(var(--green-950)/0)_58%)]"
                />
                <figcaption
                  data-photo-caption=""
                  className="absolute inset-x-3 bottom-2.5 flex items-center gap-1.5 text-[13px] leading-tight font-medium text-white lg:inset-x-4 lg:bottom-3 lg:text-[14px]"
                >
                  <Icon size={15} weight="bold" aria-hidden="true" className="shrink-0" />
                  {t(`hero.photos.${key}.caption`)}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

/**
 * `sizes` is the width the photo is drawn at, not the tile's: object-cover scales a wide photo
 * to the tile's height, so the concert is drawn about twice as wide as its tile.
 */
const MOMENTS: readonly {
  key: 'circle' | 'invest' | 'events';
  image: ImageName;
  Icon: typeof UsersThree;
  sizes: string;
  position: string;
}[] = [
  {
    key: 'circle',
    image: 'hero-circle',
    Icon: UsersThree,
    sizes: '(min-width: 1024px) 480px, (min-width: 640px) 544px, 92vw',
    position: 'object-[50%_12%]',
  },
  {
    key: 'invest',
    image: 'hero-invest',
    Icon: TrendUp,
    sizes: '(min-width: 1024px) 240px, (min-width: 640px) 270px, 46vw',
    position: 'object-[50%_25%]',
  },
  {
    key: 'events',
    image: 'hero-events',
    Icon: Ticket,
    sizes: '(min-width: 1024px) 440px, (min-width: 640px) 400px, 84vw',
    position: 'object-[52%_50%]',
  },
];
