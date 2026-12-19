import { useLocale, useTranslations } from 'next-intl';
import { formatRwf } from '@/lib/format';
import type { Locale } from '@/i18n/routing';

// Illustrative figures only. The parent PhoneFrame makes this inert and aria-hidden,
// so nothing here may be a link or a button.
const BALANCE = 124500;
const SAVED = 180000;
const GOAL = 300000;

export function HomeScreen() {
  const t = useTranslations('mockups.home');
  const locale = useLocale() as Locale;
  const initials = t('initials').split(' ');
  const pct = Math.round((SAVED / GOAL) * 100);

  return (
    <div className="flex flex-col gap-3 bg-bg p-4 text-ink [container-type:inline-size]">
      <p className="text-small text-muted">{t('greeting')}</p>
      <div className="rounded-xl bg-green-900 p-4 text-green-50">
        <p className="text-small text-green-200">{t('balanceLabel')}</p>
        <p className="mt-1 text-[clamp(16px,7.5cqw,26px)] font-medium tabular-nums">
          {formatRwf(BALANCE, locale)}
        </p>
      </div>
      <div className="rounded-xl border border-line bg-white p-4">
        <p className="font-medium">{t('circleName')}</p>
        <ul className="mt-2 flex">
          {initials.map((i) => (
            <li
              key={i}
              className="-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-white bg-green-100 text-[12px] font-medium text-green-900 first:ml-0"
            >
              {i}
            </li>
          ))}
        </ul>
        <div className="mt-3 h-2 rounded-full bg-green-50">
          <div className="h-2 rounded-full bg-green-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-small mt-2 tabular-nums text-muted">
          {formatRwf(SAVED, locale)} {t('circleSaved')} {formatRwf(GOAL, locale)}
        </p>
      </div>
      <div className="rounded-xl border border-line bg-white p-4">
        <div className="text-small flex flex-wrap justify-between gap-x-3 text-muted">
          <p>{t('eventLabel')}</p>
          <p className="tabular-nums">{t('eventDate')}</p>
        </div>
        <p className="mt-1 font-medium">{t('eventName')}</p>
      </div>
    </div>
  );
}
