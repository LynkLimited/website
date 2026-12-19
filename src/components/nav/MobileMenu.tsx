'use client';

import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import type { Locale } from '@/i18n/routing';
import { onHomeWithForm } from '@/lib/waitlist/focus';
import { LanguageRow } from './LanguageSwitch';
import { MenuIcon } from './MenuIcon';

type Item = { id: string; label: string };

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Full-screen sheet. Rendered only while open; focus, scroll lock and inert are managed here. */
export function MobileMenu({
  id,
  locale,
  items,
  labels,
  base,
  suffix,
  onClose,
}: {
  id: string;
  locale: Locale;
  items: Item[];
  labels: {
    join: string;
    joinShort?: string;
    menu: string;
    close: string;
    language: string;
    home: string;
  };
  /** `''` on the home page, `/${locale}/` elsewhere (links then navigate home). */
  base: string;
  suffix: string;
  onClose: (target?: string) => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  // Mount as two lines, then morph into the X on the next frames.
  const [iconOpen, setIconOpen] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setIconOpen(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-menu-open', '');
    const inerted = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== dialog.current,
    );
    inerted.forEach((el) => (el.inert = true));
    closeButton.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialog.current) return;
      const focusables = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.closest('[hidden]'),
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!dialog.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => desktop.matches && onClose();
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onChange);
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onChange);
      inerted.forEach((el) => (el.inert = false));
      html.removeAttribute('data-menu-open');
    };
  }, [onClose]);

  // On the home page, close and then scroll. Elsewhere the link navigates home by itself.
  const choose = (target: string) => (e: React.MouseEvent) => {
    if (base) return onClose();
    e.preventDefault();
    onClose(target);
  };

  // Where the form is on this page, close first and let the nav focus it once inert is released.
  const join = (e: React.MouseEvent) => {
    const modified = e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (modified || !onHomeWithForm()) return onClose();
    e.preventDefault();
    onClose('waitlist-hero');
  };

  return (
    <div
      ref={dialog}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={labels.menu}
      className="menu-sheet fixed inset-0 z-(--z-sheet) flex flex-col bg-bg"
    >
      <div className="rail flex h-[var(--nav-h)] w-full shrink-0 items-center justify-between">
        <a
          href={base || '#top'}
          aria-label={labels.home}
          onClick={choose('top')}
          className="focus-ring inline-flex min-h-11 items-center rounded-lg"
        >
          <Logo variant="onLight" />
        </a>
        <button
          ref={closeButton}
          type="button"
          aria-label={labels.close}
          onClick={() => onClose()}
          className="focus-ring -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg"
        >
          <MenuIcon open={iconOpen} />
        </button>
      </div>
      <div className="menu-sheet-body rail flex w-full flex-1 flex-col gap-8 overflow-y-auto pb-8 pt-4">
        <nav aria-label={labels.menu}>
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`${base}#${item.id}`}
                  onClick={choose(item.id)}
                  className="focus-ring flex min-h-14 items-center border-b border-[color:var(--rule)] py-2 text-[clamp(1.5rem,6vw,2rem)] leading-tight font-medium text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageRow locale={locale} label={labels.language} suffix={suffix} />
        {/* Full width on phones; its own width on tablets, where full width is a 720px slab. */}
        <Button
          href={`${base}#waitlist-hero`}
          onClick={join}
          className="mt-auto w-full sm:w-auto sm:self-start"
        >
          {labels.join}
        </Button>
      </div>
    </div>
  );
}
