'use client';

import { useEffect, useRef } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import type { Locale } from '@/i18n/routing';
import { LanguageSwitch } from './LanguageSwitch';
import { MenuIcon } from './MenuIcon';

type Item = { id: string; label: string };

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Full-screen sheet. Rendered only while open; focus, scroll lock and inert are managed here. */
export function MobileMenu({
  id,
  locale,
  items,
  labels,
  onClose,
}: {
  id: string;
  locale: Locale;
  items: Item[];
  labels: { join: string; menu: string; close: string; language: string; home: string };
  onClose: (target?: string) => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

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

  const choose = (target: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onClose(target);
  };

  return (
    <div
      ref={dialog}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={labels.menu}
      className="fixed inset-0 z-[60] flex flex-col bg-bg"
    >
      <div className="rail flex h-[var(--nav-h)] shrink-0 items-center justify-between">
        <a
          href="#top"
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
          <MenuIcon open />
        </button>
      </div>
      <div className="rail flex flex-1 flex-col gap-2 overflow-y-auto pb-8 pt-6">
        <nav aria-label={labels.menu}>
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={choose(item.id)}
                  className="focus-ring flex min-h-14 items-center text-[22px] font-medium text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch locale={locale} label={labels.language} inline />
        <Button href="#waitlist-hero" onClick={() => onClose()} className="mt-auto w-full">
          {labels.join}
        </Button>
      </div>
    </div>
  );
}
