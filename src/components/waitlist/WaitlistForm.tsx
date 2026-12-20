'use client';

import { withBase } from '@/lib/base-path';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FlagRW } from '@/components/brand/FlagRW';
import { ArrowRight } from '@phosphor-icons/react';
import { LogoLoader } from '@/components/brand/LogoLoader';
import { Button } from '@/components/ui/Button';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import type { WaitlistMode } from '@/lib/waitlist/config';
import { formatPhoneInput, normalizeRwandaPhone } from '@/lib/waitlist/phone';
import { submitWaitlist } from '@/lib/waitlist/submit';

/** The dark tone uses a light red for errors: 6.2:1 on green-900, where `danger` is far too dark. */
export const waitlistTones = {
  light: { text: 'text-ink', body: 'text-body', error: 'text-danger' },
  dark: { text: 'text-green-50', body: 'text-green-50', error: 'text-[hsl(4_90%_80%)]' },
} as const;

/**
 * The phone card is the field: light in both tones, so its contents never change colour.
 * Its border is 3.3:1 on the page (WCAG 1.4.11); every text on it is at least 4.5:1.
 */
export const phoneCard = {
  fill: 'bg-white',
  border: 'border-[hsl(156_8%_52%)]',
  errorBorder: 'border-danger',
  label: 'text-muted',
  country: 'text-muted',
  value: 'text-ink',
  placeholder: 'placeholder:text-muted',
  chipFill: 'bg-surface',
  chipText: 'text-ink',
} as const;

const PLACEHOLDER = '788 123 456';

/** Anchors land below the fixed nav, not under it. */
const ANCHOR_OFFSET = 'scroll-mt-[calc(var(--nav-h)+16px)]';

type Fields = { phone?: 'empty' | 'invalid'; consent?: boolean };
type Phase = 'idle' | 'submitting' | 'retry' | 'rate_limited' | 'done' | 'already';

export function WaitlistForm({
  source,
  mode,
  tone = 'light',
}: {
  source: 'hero' | 'final';
  mode: WaitlistMode;
  tone?: 'light' | 'dark';
}) {
  const t = useTranslations('waitlist');
  const locale = useLocale() as Locale;
  const c = waitlistTones[tone];
  const id = `waitlist-${source}`;

  const [fields, setFields] = useState<Fields>({});
  const [phase, setPhase] = useState<Phase>('idle');
  const [summary, setSummary] = useState('');

  const formRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const hpRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const firstFocus = useRef<number | null>(null);
  const busy = useRef(false);
  /** The phone value after the last edit, so a deleted group gap can be told from a digit. */
  const lastPhone = useRef<string | null>(null);

  // The no-JS fallback is a native POST; mark when React has taken over the form.
  useEffect(() => {
    const form = formRef.current;
    form?.setAttribute('data-ready', '');
    lastPhone.current = phoneRef.current?.value ?? '';
    // Filled before the scripts arrived: no focus event was seen, so count from navigation start
    // (0 on the performance.now() timeline), a true lower bound on how long the fill took.
    if (phoneRef.current?.value || form?.contains(document.activeElement)) firstFocus.current = 0;
  }, []);
  useEffect(() => {
    if (phase === 'done' || phase === 'already') doneRef.current?.focus();
    // The button was disabled while joining, which drops focus to <body>; give it back.
    if (phase === 'retry' || phase === 'rate_limited') {
      formRef.current?.querySelector<HTMLButtonElement>('button[type=submit]')?.focus();
    }
  }, [phase]);

  const onFirstFocus = () => {
    if (firstFocus.current !== null) return;
    firstFocus.current = performance.now();
    track('waitlist_start', { source, locale });
  };

  // Uncontrolled on purpose: the value is set here, never from state, so typing before hydration
  // survives and submit reads exactly what the visitor sees.
  const onPhoneInput = (e: FormEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const next = formatPhoneInput({
      value: input.value,
      caret: input.selectionStart ?? input.value.length,
      previous: lastPhone.current,
      inputType: (e.nativeEvent as InputEvent).inputType,
    });
    if (next.value !== input.value) {
      input.value = next.value;
      if (document.activeElement === input) input.setSelectionRange(next.caret, next.caret);
    }
    lastPhone.current = input.value;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    // Read from the DOM, not state, so anything typed before hydration is kept.
    const parsed = normalizeRwandaPhone(phoneRef.current?.value ?? '');
    const consented = consentRef.current?.checked ?? false;
    const next: Fields = {};
    if (!parsed.ok) next.phone = parsed.error;
    if (!consented) next.consent = true;
    setFields(next);
    if (!parsed.ok || !consented) {
      setPhase('idle');
      setSummary(t('errors.summary'));
      (next.phone ? phoneRef : consentRef).current?.focus();
      return;
    }
    setSummary('');
    track('waitlist_submit', { source, locale });
    if (mode.mode === 'disconnected') {
      // Preview builds only (a production build without an endpoint fails, config.ts): the whole
      // flow, for review, ending in the normal confirmation. No request is made and nothing is
      // stored; the number goes no further than this function.
      track('waitlist_success', { source, locale });
      setPhase('done');
      return;
    }
    busy.current = true;
    setPhase('submitting');
    const started = firstFocus.current;
    const { kind } = await submitWaitlist(mode.endpoint, {
      phone: parsed.e164,
      consent: true,
      locale,
      source,
      hp: hpRef.current?.value ?? '',
      elapsedMs: started === null ? 0 : Math.max(1, Math.round(performance.now() - started)),
    });
    busy.current = false;
    if (kind === 'joined' || kind === 'already_joined') {
      track('waitlist_success', { source, locale });
      setPhase(kind === 'joined' ? 'done' : 'already');
      return;
    }
    track('waitlist_error', { source, locale });
    if (kind === 'invalid_phone') {
      setFields({ phone: 'invalid' });
      setSummary(t('errors.summary'));
      setPhase('idle');
      phoneRef.current?.focus();
    } else if (kind === 'consent_required') {
      setFields({ consent: true });
      setSummary(t('errors.summary'));
      setPhase('idle');
      consentRef.current?.focus();
    } else setPhase(kind === 'rate_limited' ? 'rate_limited' : 'retry');
  };

  const joined = (
    <p
      id="joined"
      role="status"
      className={`hidden target:block ${ANCHOR_OFFSET} text-[18px] font-medium ${c.text}`}
    >
      {t('success')}
    </p>
  );

  if (phase === 'done' || phase === 'already') {
    return (
      <div role="status" aria-live="polite">
        <div
          id={`${id}-done`}
          ref={doneRef}
          tabIndex={-1}
          className={`text-[18px] font-medium ${c.text} focus-ring`}
        >
          {t(phase === 'done' ? 'success' : 'alreadyJoined')}
        </div>
      </div>
    );
  }

  const phoneError = fields.phone
    ? t(fields.phone === 'empty' ? 'errors.empty' : 'errors.invalid')
    : '';
  const serverError =
    phase === 'rate_limited' ? t('rateLimited') : phase === 'retry' ? t('errors.generic') : '';
  const phoneErrId = `${id}-phone-error`;
  const consentErrId = `${id}-consent-error`;
  const prefixId = `${id}-prefix`;

  return (
    <div>
      {source === 'hero' && joined}
      <form
        ref={formRef}
        id={id}
        method="post"
        action={mode.mode === 'live' ? mode.endpoint : undefined}
        noValidate
        onSubmit={onSubmit}
        onFocusCapture={onFirstFocus}
        className={`flex w-full max-w-md flex-col gap-4 ${ANCHOR_OFFSET}`}
      >
        <div className="flex flex-col gap-2">
          {/* The whole card is the field: a press anywhere on it lands in the input. */}
          <div
            data-phone-card=""
            data-invalid={fields.phone ? '' : undefined}
            onClick={(e) => {
              const input = phoneRef.current;
              if (!input || e.target === input) return;
              input.focus();
              input.setSelectionRange(input.value.length, input.value.length);
            }}
            className={`phone-card cursor-text rounded-[18px] border px-4 pb-2 pt-3 ${phoneCard.fill} ${fields.phone ? phoneCard.errorBorder : phoneCard.border}`}
          >
            <div className="flex items-baseline justify-between gap-3 text-[13px] leading-5">
              <label htmlFor={`${id}-phone`} className={`font-medium ${phoneCard.label}`}>
                {t('phoneLabel')}
              </label>
              <span aria-hidden="true" className={phoneCard.country}>
                {t('country')}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span
                id={prefixId}
                className={`phone-prefix inline-flex h-9 shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3 tabular-nums ${phoneCard.chipFill} ${phoneCard.chipText}`}
              >
                <FlagRW size={22} />
                +250
              </span>
              <input
                ref={phoneRef}
                id={`${id}-phone`}
                data-field="phone"
                name={mode.mode === 'live' ? 'phone' : undefined}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder={PLACEHOLDER}
                onInput={onPhoneInput}
                aria-invalid={fields.phone ? 'true' : undefined}
                aria-describedby={fields.phone ? `${prefixId} ${phoneErrId}` : prefixId}
                className={`phone-input h-12 w-full min-w-0 flex-1 bg-transparent tabular-nums outline-none ${phoneCard.value} ${phoneCard.placeholder}`}
              />
            </div>
          </div>
          {fields.phone && (
            <p id={phoneErrId} className={`text-[14px] ${c.error}`}>
              {phoneError}
            </p>
          )}
        </div>
        <input type="hidden" name="dialCode" value="+250" />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="source" value={source} />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '-10000px',
            width: 1,
            height: 1,
            overflow: 'hidden',
          }}
        >
          <input
            ref={hpRef}
            name="hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>
        <div className="flex flex-col gap-1">
          {/* A 20px line beside a 20px box: the box sits centred on the first line (Daniel). */}
          <label className={`flex min-h-11 items-start gap-3 text-[14px] leading-5 ${c.body}`}>
            <input
              ref={consentRef}
              type="checkbox"
              name="consent"
              required
              aria-invalid={fields.consent ? 'true' : undefined}
              aria-describedby={fields.consent ? consentErrId : undefined}
              className="focus-ring h-5 w-5 shrink-0 accent-green-600"
            />
            <span>
              {t.rich('consent', {
                link: (chunks) => (
                  <a
                    href={withBase(`/${locale}/privacy/`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring underline underline-offset-2"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </span>
          </label>
          {fields.consent && (
            <p id={consentErrId} className={`text-[14px] ${c.error}`}>
              {t('errors.consent')}
            </p>
          )}
        </div>
        <Button
          type="submit"
          tone={tone}
          disabled={phase === 'submitting'}
          aria-busy={phase === 'submitting' || undefined}
          className="w-full"
        >
          {phase === 'submitting' ? (
            <span className="inline-flex items-center gap-2.5">
              <LogoLoader />
              {t('joining')}
            </span>
          ) : (
            <>
              {phase === 'idle' ? t('submit') : t('retry')}
              {/* Leans toward where the button takes you; decorative. */}
              <ArrowRight
                data-button-arrow=""
                size={18}
                weight="bold"
                aria-hidden="true"
                className="transition-transform duration-250 ease-out group-hover/button:translate-x-1 motion-reduce:transition-none"
              />
            </>
          )}
        </Button>
        <div
          role="status"
          aria-live="polite"
          className={`text-[14px] ${serverError ? c.error : 'sr-only'}`}
        >
          {serverError || summary}
        </div>
      </form>
    </div>
  );
}
