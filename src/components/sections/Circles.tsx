import { ShieldCheck, UsersThree } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { stagger } from '@/components/motion/stagger';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

/**
 * Circles (R76): a real table of friends beside the three steps of a circle. The steps are a true
 * sequence, so they are numbered, and the route line runs from each to the next: the one place on
 * the page where the line links things that are actually linked. The trust line closes it.
 */
export function Circles() {
  const t = useTranslations('circles');
  const steps = t.raw('steps') as string[];
  return (
    <Section id="circles" labelledBy="circles-title" tone="mist">
      <TwoToneHeading
        id="circles-title"
        lead={t('heading')}
        rest={t('headingMuted')}
        className="section-head"
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
        <figure
          data-motion=""
          data-m="photo"
          className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-green-950 lg:aspect-[5/4]"
        >
          <Picture
            name="circles-table"
            alt={t('photo.alt')}
            sizes="(min-width: 1280px) 690px, (min-width: 1024px) 54vw, 92vw"
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          />
          {/* The hero's fall into green, so the caption reads. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.75),hsl(var(--green-950)/0)_45%)]"
          />
          <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center gap-2 text-[14px] leading-tight font-medium text-white lg:inset-x-5 lg:bottom-4 lg:text-[15px]">
            <UsersThree size={16} weight="bold" aria-hidden="true" className="shrink-0" />
            {t('photo.caption')}
          </figcaption>
        </figure>
        <div>
          {/* The steps in order (R83): each number pops in, then its line draws to the next. */}
          <ol role="list" data-motion="">
            {steps.map((step, i) => (
              <li key={step} className="relative flex items-start gap-5 pb-9 last:pb-0">
                <span
                  aria-hidden="true"
                  data-m="pop"
                  style={stagger(i * 3)}
                  className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-green-900 text-[18px] font-extrabold [font-stretch:70%] text-white tabular-nums"
                >
                  {i + 1}
                </span>
                {i < steps.length - 1 ? (
                  <span
                    data-step-line=""
                    data-m="line"
                    style={stagger(i * 3 + 1)}
                    aria-hidden="true"
                    className="absolute top-11 bottom-0 left-[21.5px] w-px bg-green-500/60"
                  />
                ) : null}
                <p className="text-card pt-1.5 font-semibold text-ink">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 flex items-start gap-4 border-t border-line pt-8">
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-green-500 text-green-950"
            >
              <ShieldCheck size={22} weight="bold" />
            </span>
            <span data-trust-line="" className="text-lead pt-1.5 font-semibold text-ink">
              {t('trust')}
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
