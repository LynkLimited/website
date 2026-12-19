import { IdentificationCard, PiggyBank, Ticket, TrendUp } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { FlagRW } from '@/components/brand/FlagRW';
import { Section } from '@/components/ui/Section';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

/**
 * How it works (R76): three steps on one route line, across from 1024px and down on a phone. Each
 * step shows something real from the page rather than a mockup: the +250 chip and an ID, the two
 * payment marks, the three things Lynk is for. Those are decoration; the sentence says it.
 */
export function HowItWorks() {
  const t = useTranslations('howItWorks');
  const steps = t.raw('steps') as string[];
  return (
    <Section id="how-it-works" labelledBy="how-it-works-title" tone="mist">
      <TwoToneHeading id="how-it-works-title" lead={t('heading')} className="section-head" />
      <ol role="list" className="grid gap-10 lg:grid-cols-3 lg:gap-8">
        {steps.map((step, i) => (
          <li key={step} className="relative flex items-start gap-5 lg:block">
            <span
              aria-hidden="true"
              className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-green-900 text-[18px] font-extrabold [font-stretch:70%] text-white tabular-nums"
            >
              {i + 1}
            </span>
            {i < steps.length - 1 ? (
              <>
                {/* Down to the next step on a phone; across to it from 1024px (the gap is 2rem). */}
                <span
                  data-step-line=""
                  aria-hidden="true"
                  className="absolute top-11 -bottom-10 left-[21.5px] w-px bg-green-500/60 lg:hidden"
                />
                <span
                  data-step-line=""
                  aria-hidden="true"
                  className="absolute top-[21.5px] left-11 hidden h-px w-[calc(100%-2.75rem+2rem)] bg-green-500/60 lg:block"
                />
              </>
            ) : null}
            <div className="pt-1.5 lg:mt-6 lg:pt-0">
              <p className="text-card max-w-[22ch] font-semibold text-ink">{step}</p>
              <div data-step-visual="" aria-hidden="true" className="mt-5 flex items-center gap-2">
                {VISUALS[i]}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

const disc = 'grid size-10 place-items-center rounded-full';

const VISUALS: readonly ReactNode[] = [
  <>
    <span className="phone-prefix inline-flex h-10 items-center gap-2 rounded-full bg-white pr-3.5 pl-1.5 text-ink tabular-nums">
      <FlagRW size={26} />
      +250
    </span>
    <span className={`${disc} bg-white text-ink`}>
      <IdentificationCard size={20} weight="bold" />
    </span>
  </>,
  <span key="marks" className="inline-flex h-10 items-center gap-2.5 rounded-full bg-white px-3">
    {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
    <img src="/brands/mtn-momo.png" alt="" width={24} height={24} className="size-6" />
    <span className="h-4 w-px bg-line" />
    {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
    <img src="/brands/airtel-money.png" alt="" width={21} height={28} className="h-7 w-auto" />
  </span>,
  <>
    {[PiggyBank, TrendUp, Ticket].map((Icon, i) => (
      <span key={i} className={`${disc} bg-green-500 text-green-950`}>
        <Icon size={20} weight="bold" />
      </span>
    ))}
  </>,
];
