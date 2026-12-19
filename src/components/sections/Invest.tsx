import { Bank, ChartPieSlice, Clock, Coins } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { stagger } from '@/components/motion/stagger';
import { examplePositions } from '@/components/sections/marquee-bands';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

/**
 * Invest (R76), on the page's deepest green. No portfolio mockup (§19.1): the real thing instead,
 * the five companies listed on the Rwanda Stock Exchange with their own logos (Daniel's go-ahead,
 * pending written permission, as in the marquee) and their tickers, then government bonds. No
 * prices: they age, and the marquee already shows them under "Example".
 */
export function Invest() {
  const t = useTranslations('invest');
  return (
    <Section id="invest" labelledBy="invest-title" tone="darker">
      <TwoToneHeading
        id="invest-title"
        lead={t('heading')}
        rest={t('headingMuted')}
        tone="dark"
        className="section-head"
      />
      {/*
        Three items in reading order: points, board, risk. The footnote closes the section: after
        the board on a phone, under the points beside it from 1024px.
      */}
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-10">
        <div className="lg:col-start-1 lg:row-start-1">
          <ul data-points="" data-motion="" role="list" className="flex flex-col gap-7">
            {POINTS.map(({ key, Icon }, i) => (
              <li key={key} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  data-m="pop"
                  style={stagger(i * 2)}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-green-500 text-green-950"
                >
                  <Icon size={22} weight="bold" />
                </span>
                <p className="text-lead max-w-[30ch] pt-1.5 text-white">{t(`points.${key}`)}</p>
              </li>
            ))}
          </ul>
        </div>
        <div
          data-board=""
          className="rounded-2xl bg-green-900 p-2 sm:p-3 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <p className="text-small px-3 pt-2 pb-3 text-green-50/75">{t('board')}</p>
          {/* The board fills in row by row as it comes into view (R83). */}
          <ul
            role="list"
            data-motion=""
            className="divide-y divide-green-50/10 overflow-hidden rounded-xl bg-green-950/50"
          >
            {examplePositions.map((p, i) => (
              <li
                key={p.ticker}
                data-m="slide"
                style={stagger(i)}
                className="flex items-center gap-4 px-3 py-3.5 sm:px-4"
              >
                <span
                  className={`grid h-11 w-24 shrink-0 place-items-center rounded-lg ${p.logo.chip}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
                  <img
                    src={p.logo.src}
                    alt=""
                    width={p.logo.width}
                    height={p.logo.height}
                    decoding="async"
                    loading="lazy"
                    className="max-h-7 w-auto max-w-20 object-contain"
                  />
                </span>
                <span className="text-body-fluid font-semibold text-white">{p.name}</span>
                <span className="text-small ml-auto font-medium tracking-wide text-green-50/60">
                  {p.ticker}
                </span>
              </li>
            ))}
            <li
              data-m="slide"
              style={stagger(examplePositions.length)}
              className="flex items-center gap-4 px-3 py-3.5 sm:px-4"
            >
              <span
                aria-hidden="true"
                className="grid h-11 w-24 shrink-0 place-items-center rounded-lg bg-green-500 text-green-950"
              >
                <Bank size={24} weight="bold" />
              </span>
              <span className="text-body-fluid font-semibold text-white">{t('bonds')}</span>
            </li>
          </ul>
        </div>
        <p
          data-risk=""
          className="text-small max-w-[46ch] text-green-50/65 lg:col-start-1 lg:row-start-2 lg:self-end"
        >
          {t('risk')}
        </p>
      </div>
    </Section>
  );
}

const POINTS = [
  { key: 'small', Icon: Coins },
  { key: 'anytime', Icon: Clock },
  { key: 'oneplace', Icon: ChartPieSlice },
] as const;
