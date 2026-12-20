'use client';

import { withBase } from '@/lib/base-path';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import { focusWaitlist, joinClick, onHomeWithForm } from '@/lib/waitlist/focus';
import { LanguageSwitch } from './LanguageSwitch';
import { MenuIcon } from './MenuIcon';
import { MobileMenu } from './MobileMenu';
import { NAV_ITEMS, pageInfo } from './items';

type Labels = {
  join: string;
  joinShort: string;
  menu: string;
  close: string;
  language: string;
  navigation: string;
  home: string;
};

/** Sheet's Join passes this so the form is focused once the sheet is gone and inert released. */
const JOIN_TARGET = 'waitlist-hero';

const isNavItem = (id: string) => (NAV_ITEMS as readonly string[]).includes(id);

export function NavBar({
  locale,
  items,
  labels,
}: {
  locale: Locale;
  items: { id: string; label: string }[];
  labels: Labels;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const pathname = usePathname();
  const { suffix, isHome } = pageInfo(pathname, locale);
  // Over a dark section the bar turns light on dark. The home page opens on the dark hero.
  const [overDark, setOverDark] = useState(isHome);
  const base = isHome ? '' : withBase(`/${locale}/`);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  const pendingTarget = useRef<string | null>(null);
  const menuId = useId();

  // One passive scroll listener, throttled with requestAnimationFrame: frosts the bar after 8px,
  // and lets it give way once the footer reaches it (R65). The logo stays still (R68). It also
  // reads which surface sits under the bar's middle: a dark one (data-surface) inks it light.
  useEffect(() => {
    const nav = bar.current;
    let frame = 0;
    const paint = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      if (!nav) return;
      const footer = document.getElementById('site-footer');
      if (footer) setAtFooter(footer.getBoundingClientRect().top <= nav.offsetHeight);
      const mid = nav.offsetHeight / 2;
      let dark = false;
      for (const surface of document.querySelectorAll('[data-surface="dark"]')) {
        const r = surface.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          dark = true;
          break;
        }
      }
      setOverDark(dark);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // One observer over every section: current link and first-time scroll_depth. It also watches the
  // footer, which clears the current link: no section is current once the page has ended.
  useEffect(() => {
    const seen = new Set<string>();
    let initial = true;
    const footer = document.getElementById('site-footer');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setCurrent(isNavItem(id) ? id : null);
          if (entry.target === footer) continue; // not a section: no scroll_depth event
          // The first batch only reports where the page already is; that is not scrolling.
          if (!initial && !seen.has(id)) {
            seen.add(id);
            track('scroll_depth', { section: id });
          }
        }
        initial = false;
      },
      { rootMargin: '-40% 0px -59% 0px' },
    );
    document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, [isHome]);

  const closeMenu = useCallback((target?: string) => {
    pendingTarget.current = target ?? null;
    setMenuOpen(false);
  }, []);

  // After the sheet unmounts (inert and scroll lock released): restore focus or go to the section.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (menuOpen) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    const target = pendingTarget.current;
    pendingTarget.current = null;
    if (target === JOIN_TARGET && onHomeWithForm()) focusWaitlist();
    else if (target) {
      if (location.hash === `#${target}`) {
        // Assigning the same fragment is a no-op, so scroll explicitly.
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById(target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      } else location.hash = target;
    } else toggle.current?.focus();
  }, [menuOpen]);

  const hidden = atFooter && !focusWithin && !menuOpen;
  // The open sheet is light, so the bar above it is too.
  const tone = overDark && !menuOpen ? 'dark' : 'light';

  return (
    <>
      <header
        ref={bar}
        id="site-nav"
        className="site-nav"
        data-scrolled={scrolled}
        data-hidden={hidden}
        data-tone={tone}
        onFocus={() => setFocusWithin(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
        }}
      >
        {/* From 1024px, three columns with equal outer tracks: the links centre on the page. */}
        <div className="rail flex h-full items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <a
            href={isHome ? '#top' : base}
            aria-label={labels.home}
            className="focus-ring inline-flex min-h-11 items-center rounded-lg lg:justify-self-start"
          >
            <Logo variant={tone === 'dark' ? 'onDark' : 'onLight'} />
          </a>
          <nav aria-label={labels.navigation} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`${base}#${item.id}`}
                    aria-current={current === item.id ? 'true' : undefined}
                    className="nav-ink nav-link focus-ring inline-flex h-11 items-center rounded-lg px-3 text-ui font-medium text-muted transition-colors duration-250 ease-in-out hover:text-ink aria-[current=true]:text-ink"
                  >
                    {/* R87: a line draws in under the words on hover, in place of a tinted box. */}
                    <span className="nav-line">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2 lg:justify-self-end">
            <div className="hidden lg:block">
              <LanguageSwitch locale={locale} label={labels.language} suffix={suffix} />
            </div>
            {/* The quieter of the two Join buttons in the first screen: the hero form's is the main one. */}
            <Button
              href={`${base}#waitlist-hero`}
              onClick={joinClick}
              size="sm"
              className="whitespace-nowrap"
            >
              <span className="lg:hidden">{labels.joinShort}</span>
              <span className="hidden lg:inline">{labels.join}</span>
            </Button>
            <button
              ref={toggle}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen(true)}
              className="focus-ring -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:hidden"
            >
              <span className="sr-only">{labels.menu}</span>
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>
      {menuOpen && (
        <MobileMenu
          id={menuId}
          locale={locale}
          items={items}
          labels={labels}
          base={base}
          suffix={suffix}
          onClose={closeMenu}
        />
      )}
    </>
  );
}
