'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import type { WaitlistMode } from '@/lib/waitlist/config';
import { normalizeRwandaPhone } from '@/lib/waitlist/phone';
import { submitWaitlist } from '@/lib/waitlist/submit';

/** The dark tone uses a light red for errors: 6.2:1 on green-900, where `danger` is far too dark. */
export const waitlistTones = {
  light: {
    text: 'text-ink',
    body: 'text-body',
    error: 'text-danger',
    errorBorder: 'border-danger',
    inputBorder: 'border-muted',
  },
  dark: {
    text: 'text-green-50',
    body: 'text-green-50',
    error: 'text-[hsl(4_90%_80%)]',
    errorBorder: 'border-[hsl(4_90%_80%)]',
    inputBorder: 'border-white',
  },
} as const;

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
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const firstFocus = useRef<number | null>(null);
  const busy = useRef(false);

  // The no-JS fallback is a native POST; mark when React has taken over the form.
  useEffect(() => {
    const form = formRef.current;
    form?.setAttribute('data-ready', '');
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

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    if (mode.mode === 'disconnected') {
      noticeRef.current?.focus();
      return;
    }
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
    busy.current = true;
    setPhase('submitting');
    track('waitlist_submit', { source, locale });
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
        {mode.mode === 'disconnected' && (
          <p
            ref={noticeRef}
            tabIndex={-1}
            className={`focus-ring rounded-lg border border-current px-4 py-3 text-[14px] ${c.text}`}
          >
            {t('disconnected')}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-phone`} className={`text-[14px] font-medium ${c.text}`}>
            {t('phoneLabel')}
          </label>
          <div className="flex gap-2">
            <span
              id={prefixId}
              className={`flex h-12 items-center rounded-lg border bg-white px-3 font-medium text-ink ${c.inputBorder}`}
            >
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
              maxLength={20}
              aria-invalid={fields.phone ? 'true' : undefined}
              aria-describedby={fields.phone ? `${prefixId} ${phoneErrId}` : prefixId}
              className={`focus-ring h-12 min-w-0 flex-1 rounded-lg border bg-white px-3 text-[16px] text-ink ${fields.phone ? c.errorBorder : c.inputBorder}`}
            />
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
          <label className={`flex min-h-11 items-start gap-3 text-[14px] ${c.body}`}>
            <input
              ref={consentRef}
              type="checkbox"
              name="consent"
              required
              aria-invalid={fields.consent ? 'true' : undefined}
              aria-describedby={fields.consent ? consentErrId : undefined}
              className="focus-ring mt-0.5 h-5 w-5 shrink-0 accent-green-600"
            />
            <span>
              {t.rich('consent', {
                link: (chunks) => (
                  <a
                    href={`/${locale}/privacy/`}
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
        <Button type="submit" tone={tone} disabled={phase === 'submitting'} className="w-full">
          {phase === 'submitting' ? t('joining') : phase === 'idle' ? t('submit') : t('retry')}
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
