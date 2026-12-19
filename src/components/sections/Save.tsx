import { ArrowCircleUp, HandCoins, PiggyBank, Target } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { stagger } from '@/components/motion/stagger';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { claims } from '@/content/claims';

/**
 * Save (R76): the plan's headline, words left and a tall photo right (Circles mirrors it). The grey
 * line is Daniel's "Automatic saving, daily, weekly or monthly." until a fund partner signs; only
 * then does "a professionally managed fund" appear (spec §7.6, claims.fundPartner). No figures.
 */
export function Save() {
  const t = useTranslations('save');
  return (
    <Section id="save" labelledBy="save-title" tone="default">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
        <div>
          <TwoToneHeading
            id="save-title"
            lead={t('heading')}
            rest={claims.fundPartner ? t('fund') : t('headingMuted')}
            className="section-head"
          />
          <ul data-points="" data-motion="" role="list" className="border-t border-line">
            {POINTS.map(({ key, Icon }, i) => (
              <li key={key} className="flex items-center gap-4 border-b border-line py-5">
                <span
                  aria-hidden="true"
                  data-m="pop"
                  style={stagger(i * 2)}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-green-500 text-green-950"
                >
                  <Icon size={22} weight="bold" />
                </span>
                <span className="text-card font-semibold text-ink">{t(`points.${key}`)}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure
          data-motion=""
          data-m="photo"
          className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-green-950 sm:aspect-[16/10] lg:aspect-square"
        >
          <Picture
            name="save-phone"
            alt={t('photo.alt')}
            sizes="(min-width: 1024px) 1100px, (min-width: 640px) 100vw, 125vw"
            className="absolute inset-0 h-full w-full object-cover object-[52%_50%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.75),hsl(var(--green-950)/0)_45%)]"
          />
          <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center gap-2 text-[14px] leading-tight font-medium text-white lg:inset-x-5 lg:bottom-4 lg:text-[15px]">
            <PiggyBank size={16} weight="bold" aria-hidden="true" className="shrink-0" />
            {t('photo.caption')}
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}

const POINTS = [
  { key: 'goal', Icon: Target },
  { key: 'roundup', Icon: ArrowCircleUp },
  { key: 'withdraw', Icon: HandCoins },
] as const;
