import { PiggyBank, Ticket, TrendUp, UsersThree } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { LogoMark } from '@/components/brand/Logo';
import { CornerChip } from '@/components/ui/CornerChip';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import type { ImageName } from '@/content/images';

/**
 * Everything in one app (R76): the hero's grammar in five cards. Each of four pairs a photo crop
 * with a large icon (spec §19.1, no app mockups); Pay is the one dark card, where the MoMo and
 * Airtel Money marks run along a route line into the Lynk mark. Save is wide; from 38rem of its
 * own width (a container query) its photo moves beside its words.
 *
 * The photos are mood (alt=""): each card's words say what it is, and the section the chip leads
 * to carries the described photo.
 *
 * Under a mouse (R85, Daniel): the card tilts a little to the right over a green card behind it,
 * as if stacked, and its corner arrow flies out and a new one comes in (globals.css). The `li` is
 * the still frame the mouse rests on; the face inside it is what tilts, so the card never slides
 * out from under the pointer.
 */
export function Bento() {
  const t = useTranslations();
  return (
    <Section id="features" labelledBy="features-title" tone="default">
      <TwoToneHeading id="features-title" lead={t('bento.heading')} className="section-head" />
      <ul
        role="list"
        data-reveal-batch=""
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[minmax(25rem,auto)_minmax(24rem,auto)] lg:gap-4"
      >
        {PHOTO_CARDS.map(({ key, href, image, Icon, sizes, position, span }) => {
          const title = t(`nav.${key}`);
          const wide = key === 'save';
          return (
            <li
              key={key}
              data-card={key}
              className={`relative flex flex-col ${wide ? '[--tilt:1deg]' : ''} ${span}`}
            >
              <div
                data-card-back=""
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl bg-green-600"
              />
              <div
                data-card-face=""
                className="@container relative flex flex-1 flex-col rounded-2xl bg-surface p-5 sm:p-6"
              >
                <div
                  className={`flex flex-1 flex-col ${wide ? '@[38rem]:flex-row @[38rem]:gap-8' : ''}`}
                >
                  <div
                    data-card-words=""
                    className={wide ? '@[38rem]:flex @[38rem]:w-[38%] @[38rem]:flex-col' : ''}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-card font-bold [font-stretch:82%] text-ink">{title}</h3>
                      <CornerChip href={href} label={t('bento.more', { name: title })} stretch />
                    </div>
                    <p className="text-body-fluid mt-2 max-w-[30ch] text-body">
                      {t(`bento.cards.${key}.body`)}
                    </p>
                    {wide ? (
                      // How often, said plainly (save.headingMuted): the three rhythms as quiet pills.
                      <p className="mt-5 flex flex-wrap gap-2 @[38rem]:mt-auto">
                        {(['daily', 'weekly', 'monthly'] as const).map((r) => (
                          <span
                            key={r}
                            className="text-small rounded-full bg-white px-3 py-1.5 font-medium text-ink"
                          >
                            {t(`bento.cards.save.${r}`)}
                          </span>
                        ))}
                      </p>
                    ) : null}
                  </div>
                  <div
                    data-card-photo=""
                    className={`relative mt-5 min-h-52 flex-1 overflow-hidden rounded-xl bg-green-950 sm:min-h-56 ${wide ? '@[38rem]:mt-0' : ''}`}
                  >
                    <Picture
                      name={image}
                      alt=""
                      sizes={sizes}
                      className={`absolute inset-0 h-full w-full object-cover ${position}`}
                    />
                    <span
                      data-card-icon=""
                      className="absolute bottom-3 left-3 grid size-14 place-items-center rounded-full bg-green-500 text-green-950"
                    >
                      <Icon size={28} weight="bold" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
        <li
          data-card="pay"
          className="flex flex-col rounded-2xl bg-green-900 p-5 text-green-50 sm:p-6 lg:col-span-2"
        >
          <div data-card-words="">
            <h3 className="text-card font-bold [font-stretch:82%] text-white">
              {t('bento.cards.pay.title')}
            </h3>
            <p className="text-body-fluid mt-2 max-w-[30ch] text-green-50/80">
              {t('bento.cards.pay.body')}
            </p>
          </div>
          {/*
            Money in: the two marks (Daniel's call, pending written permission, spec §17) run
            along one route line into the Lynk mark. The words above name both, so this is
            decoration to a screen reader.
          */}
          <div
            aria-hidden="true"
            className="relative mt-5 flex min-h-32 flex-1 items-center gap-3 rounded-xl bg-green-950 px-4 sm:min-h-56 sm:px-5"
          >
            <span className="inline-flex h-14 shrink-0 items-center gap-3 rounded-full bg-white px-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img src="/brands/mtn-momo.png" alt="" width={36} height={36} className="size-9" />
              <span className="h-6 w-px bg-line" />
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img
                src="/brands/airtel-money.png"
                alt=""
                width={30}
                height={40}
                className="h-10 w-auto"
              />
            </span>
            <svg
              viewBox="0 0 100 40"
              preserveAspectRatio="none"
              fill="none"
              focusable="false"
              className="h-10 min-w-6 flex-1 overflow-visible"
            >
              <path
                data-flow=""
                d="M0 20C30 20 40 6 60 6S80 20 100 20"
                strokeWidth="1"
                strokeLinecap="round"
                strokeDasharray="2 4"
                vectorEffect="non-scaling-stroke"
                className="stroke-green-400"
              />
            </svg>
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white">
              <LogoMark variant="onLight" className="size-7" />
            </span>
          </div>
        </li>
      </ul>
    </Section>
  );
}

/**
 * `sizes` is the width each photo is drawn at: object-cover scales a wide photo to its frame's
 * height, so Save's is drawn wider than its frame.
 */
const PHOTO_CARDS: readonly {
  key: 'save' | 'invest' | 'tickets' | 'circles';
  href: string;
  image: ImageName;
  Icon: typeof PiggyBank;
  sizes: string;
  position: string;
  span: string;
}[] = [
  {
    key: 'save',
    href: '#save',
    image: 'save-phone',
    Icon: PiggyBank,
    sizes: '(min-width: 1024px) 640px, (min-width: 640px) 90vw, 92vw',
    position: 'object-[42%_40%]',
    span: 'sm:col-span-2 lg:col-span-4',
  },
  {
    key: 'invest',
    href: '#invest',
    image: 'invest-office',
    Icon: TrendUp,
    sizes: '(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw',
    position: 'object-[50%_40%]',
    span: 'lg:col-span-2',
  },
  {
    key: 'tickets',
    href: '#tickets',
    image: 'goout-festival',
    Icon: Ticket,
    sizes: '(min-width: 1024px) 420px, (min-width: 640px) 50vw, 92vw',
    position: 'object-[50%_40%]',
    span: 'lg:col-span-2',
  },
  {
    key: 'circles',
    href: '#circles',
    image: 'circles-table',
    Icon: UsersThree,
    sizes: '(min-width: 1024px) 420px, (min-width: 640px) 50vw, 92vw',
    position: 'object-[50%_30%]',
    span: 'lg:col-span-2',
  },
];
