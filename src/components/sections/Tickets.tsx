import {
  CalendarCheck,
  Confetti,
  MicrophoneStage,
  SoccerBall,
  Ticket,
} from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { stagger } from '@/components/motion/stagger';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { images, type ImageName } from '@/content/images';

/**
 * Tickets (R76; called Go out until R81): three moments, not invented events: concerts, matches, festivals, each a real photo.
 * On a phone they bleed to the screen's edges in a row that snaps and scrolls with the arrow keys
 * (a focusable region); from 1024px all three stand side by side. Then the split, drawn with real
 * faces from the page's own photos: four friends along the route line into one ticket.
 */
export function Tickets() {
  const t = useTranslations('tickets');
  return (
    <Section id="tickets" labelledBy="tickets-title" tone="tint">
      <TwoToneHeading
        id="tickets-title"
        lead={t('heading')}
        rest={t('headingMuted')}
        className="section-head"
      />
      <div
        role="region"
        aria-label={t('row')}
        tabIndex={0}
        data-motion=""
        className="-mx-[var(--rail-pad)] flex snap-x snap-mandatory scroll-px-[var(--rail-pad)] gap-3 overflow-x-auto px-[var(--rail-pad)] pb-2 focus-ring sm:gap-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {TILES.map(({ key, image, Icon, position }, i) => (
          <figure
            key={key}
            data-m="photo"
            style={stagger(i * 2)}
            className="relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl bg-green-950 sm:w-[44%] lg:w-auto"
          >
            <Picture
              name={image}
              alt={t(`tiles.${key}.alt`)}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 44vw, 78vw"
              className={`absolute inset-0 h-full w-full object-cover ${position}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.8),hsl(var(--green-950)/0)_50%)]"
            />
            <figcaption className="text-card absolute inset-x-5 bottom-4 flex items-center gap-2.5 font-bold [font-stretch:82%] text-white">
              <Icon size={22} weight="bold" aria-hidden="true" className="shrink-0" />
              {t(`tiles.${key}.title`)}
            </figcaption>
          </figure>
        ))}
      </div>
      <div
        data-split=""
        data-motion=""
        className="mt-8 flex flex-col gap-8 rounded-2xl bg-white p-5 sm:p-8 lg:mt-10 lg:flex-row lg:items-center lg:justify-between"
      >
        {/*
          Four friends, one ticket: decoration to a screen reader, which hears the sentence beside it.
          On a phone the faces shrink and the line takes what is left, so the strip fits 320px.
        */}
        <div aria-hidden="true" className="flex items-center">
          <div className="flex -space-x-3">
            {/* Four friends land one by one, then the ticket they share gives a wiggle (R83). */}
            {FACES.map((f, i) => (
              <Face key={`${f.name}-${f.fx}`} {...f} i={i} />
            ))}
          </div>
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            fill="none"
            focusable="false"
            className="mx-2 h-10 min-w-6 flex-1 overflow-visible sm:w-28 sm:flex-none"
          >
            <path
              data-flow=""
              d="M0 20C30 20 40 6 60 6S80 20 100 20"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
              className="stroke-green-600"
            />
          </svg>
          <span
            data-split-ticket=""
            data-m="wiggle"
            style={stagger(9)}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-green-500 text-green-950 sm:size-14"
          >
            <Ticket size={26} weight="bold" />
          </span>
        </div>
        <div className="flex flex-col gap-3 lg:max-w-[28rem]">
          <p className="text-card font-semibold text-ink">{t('split')}</p>
          <p className="text-body-fluid flex items-start gap-2.5 text-body">
            <CalendarCheck
              size={20}
              weight="bold"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-green-700"
            />
            {t('point')}
          </p>
        </div>
      </div>
    </Section>
  );
}

/**
 * A face, cut round from one of the page's photos: the photo is drawn `zoom` times the circle's
 * width and shifted so the point (fx, fy), as fractions of the photo, sits at the centre.
 */
function Face({
  name,
  fx,
  fy,
  zoom,
  i,
}: {
  name: ImageName;
  fx: number;
  fy: number;
  zoom: number;
  i: number;
}) {
  const ratio = images[name].height / images[name].width;
  return (
    <span
      data-face=""
      data-m="pop"
      style={stagger(i * 2)}
      className="relative size-11 shrink-0 overflow-hidden rounded-full bg-green-900 ring-4 ring-white sm:size-14"
    >
      <span
        className="absolute block"
        style={{
          width: `${zoom * 100}%`,
          height: `${zoom * ratio * 100}%`,
          left: `${50 - fx * zoom * 100}%`,
          top: `${50 - fy * zoom * ratio * 100}%`,
        }}
      >
        <Picture
          name={name}
          alt=""
          sizes={`${Math.round(56 * zoom)}px`}
          zoom={false}
          className="h-full w-full"
        />
      </span>
    </span>
  );
}

const FACES: readonly { name: ImageName; fx: number; fy: number; zoom: number }[] = [
  { name: 'save-phone', fx: 0.42, fy: 0.5, zoom: 4.8 },
  { name: 'circles-table', fx: 0.28, fy: 0.48, zoom: 5.4 },
  { name: 'circles-table', fx: 0.64, fy: 0.44, zoom: 5.8 },
  { name: 'goout-match', fx: 0.77, fy: 0.46, zoom: 4.2 },
];

const TILES: readonly {
  key: 'concerts' | 'matches' | 'festivals';
  image: ImageName;
  Icon: typeof Ticket;
  position: string;
}[] = [
  { key: 'concerts', image: 'goout-concert', Icon: MicrophoneStage, position: 'object-[20%_40%]' },
  { key: 'matches', image: 'goout-match', Icon: SoccerBall, position: 'object-[72%_50%]' },
  { key: 'festivals', image: 'goout-festival', Icon: Confetti, position: 'object-[40%_50%]' },
];
