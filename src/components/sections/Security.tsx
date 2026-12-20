import { DeviceMobile } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { SecurityCards, type SecurityItem } from '@/components/sections/SecurityCards';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';
import { claims } from '@/content/claims';

/**
 * Security and trust (R76, Task 12), on green-900. Only what is true today shows: "Data stays in
 * Rwanda" waits for live hosting there (claims.ts). "Licensed partners" (R94, Daniel: "we partner
 * with licensed partners and established players in the field for any service that we render")
 * is a commitment in the future tense, like the FAQ's "Who holds my money?", and names no
 * regulator until contracts are signed. The others are worded as design.
 *
 * R77 (Daniel: "can they both have images?"): a real photo joins the cards as one set of tiles,
 * 16px apart. Three items in reading order, heading, photo, cards: one under another on a phone;
 * from 1024px the heading and cards share the left column and the photo stands beside them at
 * their full height; the cards stretch to meet it, icon at the top and words at the foot, like
 * the bento's tiles.
 */
export function Security() {
  const t = useTranslations('security');
  const item = (key: SecurityItem['key'], claim?: SecurityItem['claim']): SecurityItem => ({
    key,
    title: t(`items.${key}.title`),
    body: t(`items.${key}.body`),
    claim,
  });
  return (
    <Section id="security" labelledBy="security-title" tone="dark">
      <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:grid-rows-[auto_1fr] lg:gap-x-4">
        <TwoToneHeading
          id="security-title"
          lead={t('heading')}
          tone="dark"
          className="section-head lg:col-start-1 lg:row-start-1"
        />
        <figure className="relative mb-4 aspect-[4/5] overflow-hidden rounded-2xl bg-green-950 sm:aspect-[16/10] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 lg:aspect-auto lg:min-h-[34rem]">
          <Picture
            name="security-phone"
            alt={t('photo.alt')}
            sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, 92vw"
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          />
          {/* The hero's fall into green, so the caption reads. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--green-950)/0.75),hsl(var(--green-950)/0)_45%)]"
          />
          <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center gap-2 text-[14px] leading-tight font-medium text-white lg:inset-x-5 lg:bottom-4 lg:text-[15px]">
            <DeviceMobile size={16} weight="bold" aria-hidden="true" className="shrink-0" />
            {t('photo.caption')}
          </figcaption>
        </figure>
        <div className="lg:col-start-1 lg:row-start-2">
          <SecurityCards
            flags={claims}
            items={[
              item('yourName'),
              item('licensed'),
              item('dataInRwanda', 'dataInRwanda'),
              item('locked'),
            ]}
          />
        </div>
      </div>
    </Section>
  );
}
