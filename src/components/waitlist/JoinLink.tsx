'use client';

import { withBase } from '@/lib/base-path';
import type { ReactNode } from 'react';
import { joinClick } from '@/lib/waitlist/focus';

/**
 * A "Join the waitlist" link outside the nav (the footer's). It always points at the home page's
 * hero form; on the home page a plain click focuses the phone field instead of jumping (R36, R36a).
 * Modified clicks, and every click without scripts, follow the href.
 */
export function JoinLink({
  locale,
  className,
  children,
}: {
  locale: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={withBase(`/${locale}/#waitlist-hero`)} onClick={joinClick} className={className}>
      {children}
    </a>
  );
}
