'use client';

import { withBase } from '@/lib/base-path';
import { CaretDown, Globe } from '@phosphor-icons/react';
import { LanguageFlag } from '@/components/brand/Flags';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import { LANGUAGES, pageInfo, safeHash } from './items';

type Props = {
  locale: Locale;
  label: string;
  /** Allow-listed page path after the locale: '', 'privacy/' or 'terms/'. */
  suffix?: string;
};

/**
 * The current fragment, kept only if it is a known section id (`location.hash` is user-controlled).
 * Hrefs render as `/${l}/${suffix}` on the server and, on the home page only, gain this on the client.
 */
function useSectionHash() {
  const [hash, setHash] = useState('');
  useEffect(() => {
    const sync = () => setHash(safeHash(location.hash));
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return [hash, setHash] as const;
}

const hrefFor = (to: string, suffix: string, hash: string) =>
  withBase(`/${to}/${suffix}${suffix ? '' : hash}`);

const onChoose = (from: Locale, to: string) => () => {
  if (to !== from) track('language_change', { from, to });
};

/** Desktop: a disclosure, a button that reveals links to the same page in the other languages. */
export function LanguageSwitch({ locale, label, suffix = '' }: Props) {
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useSectionHash();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = LANGUAGES.find((l) => l.locale === locale)!;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
    };
    const node = root.current;
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer);
    node?.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer);
      node?.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${current.code}`}
        onClick={() => {
          setHash(safeHash(location.hash));
          setOpen((o) => !o);
        }}
        className="nav-ink nav-link focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-ui font-medium text-muted transition-colors duration-250 ease-in-out hover:text-ink"
      >
        <Globe size={18} aria-hidden="true" />
        <span aria-hidden="true" className="nav-line">
          {current.code}
        </span>
        <CaretDown size={12} aria-hidden="true" />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute right-0 top-full z-(--z-dropdown) mt-2 min-w-44 rounded-xl border border-line bg-bg p-1 shadow-[0_2px_8px_hsl(var(--ink)/0.08)]"
      >
        {LANGUAGES.map((l) => (
          <li key={l.locale}>
            <a
              href={hrefFor(l.locale, suffix, hash)}
              lang={l.locale}
              hrefLang={l.locale}
              aria-current={l.locale === locale ? 'true' : undefined}
              onClick={onChoose(locale, l.locale)}
              className="nav-link focus-ring flex h-11 items-center rounded-lg px-3 text-ui text-body hover:text-ink aria-[current=true]:font-medium aria-[current=true]:text-ink"
            >
              <span className="nav-line">{l.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Menu sheet: the three languages in view as one row of 44px links under a small label, with
 * nothing to open. The first link's text starts on the menu links' left edge (the list's -mx-3
 * cancels the links' px-3), and the current one is ink with an underline, so nothing juts out.
 */
export function LanguageRow({ locale, label, suffix = '' }: Props) {
  const [hash] = useSectionHash();
  const labelId = useId();
  return (
    <div>
      <p id={labelId} className="text-small text-muted">
        {label}
      </p>
      <ul aria-labelledby={labelId} className="-mx-3 mt-1 flex flex-wrap gap-x-1">
        {LANGUAGES.map((l) => (
          <li key={l.locale}>
            <a
              href={hrefFor(l.locale, suffix, hash)}
              lang={l.locale}
              hrefLang={l.locale}
              aria-current={l.locale === locale ? 'true' : undefined}
              onClick={onChoose(locale, l.locale)}
              data-current-line=""
              className="nav-link focus-ring inline-flex h-11 items-center rounded-lg px-3 text-body-fluid font-medium text-muted transition-colors duration-250 ease-in-out hover:text-ink aria-[current=true]:text-ink"
            >
              <span className="nav-line">{l.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Footer: the three languages as a list of links under the column's heading. The footer sits in
 * the layout, so it learns which page it is on from the pathname, through the same allow-list.
 */
export function FooterLanguages({
  locale,
  labelledBy,
  linkClassName = '',
}: {
  locale: Locale;
  /** The id of the column heading that names the list. */
  labelledBy: string;
  linkClassName?: string;
}) {
  const { suffix } = pageInfo(usePathname(), locale);
  const [hash] = useSectionHash();
  return (
    <ul aria-labelledby={labelledBy} className="flex flex-row flex-wrap gap-x-5">
      {LANGUAGES.map((l) => (
        <li key={l.locale}>
          <a
            href={hrefFor(l.locale, suffix, hash)}
            lang={l.locale}
            hrefLang={l.locale}
            aria-current={l.locale === locale ? 'true' : undefined}
            onClick={onChoose(locale, l.locale)}
            className={linkClassName}
          >
            <LanguageFlag locale={l.locale} />
            {l.name}
          </a>
        </li>
      ))}
    </ul>
  );
}
