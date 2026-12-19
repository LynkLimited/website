'use client';

import { CaretDown, Globe } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import { LANGUAGES, safeHash } from './items';

/**
 * A disclosure: a button that reveals links to the same page in the other languages.
 * Hrefs render as `/${l}/${suffix}` on the server and, on the home page only, gain the current
 * section hash on the client.
 */
export function LanguageSwitch({
  locale,
  label,
  suffix = '',
  inline = false,
}: {
  locale: Locale;
  label: string;
  /** Allow-listed page path after the locale: '', 'privacy/' or 'terms/'. */
  suffix?: string;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = LANGUAGES.find((l) => l.locale === locale)!;

  useEffect(() => {
    const sync = () => setHash(safeHash(location.hash));
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // The menu sheet also listens for Escape; this one only closes the list.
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
    <div ref={root} className={inline ? 'w-full' : 'relative'}>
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
        className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium text-body transition-colors duration-250 ease-in-out hover:bg-ink/[.04] hover:text-ink lg:h-10"
      >
        <Globe size={18} aria-hidden="true" />
        <span aria-hidden="true">{current.code}</span>
        <CaretDown size={12} aria-hidden="true" />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className={
          inline
            ? 'mt-1 flex flex-col'
            : 'absolute right-0 top-full z-10 mt-2 min-w-44 rounded-xl border border-line bg-bg p-1 shadow-lg'
        }
      >
        {LANGUAGES.map((l) => (
          <li key={l.locale}>
            <a
              href={`/${l.locale}/${suffix}${suffix ? '' : hash}`}
              lang={l.locale}
              hrefLang={l.locale}
              aria-current={l.locale === locale ? 'true' : undefined}
              onClick={() => {
                if (l.locale !== locale) track('language_change', { from: locale, to: l.locale });
              }}
              className="focus-ring flex h-11 items-center rounded-lg px-3 text-[15px] text-body hover:bg-ink/[.04] hover:text-ink aria-[current=true]:font-bold aria-[current=true]:text-ink"
            >
              {l.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
