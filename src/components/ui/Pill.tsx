import type { ReactNode } from 'react';
import { ArrowRight } from '@phosphor-icons/react/ssr';

export function Pill({
  children,
  href,
  linkLabel,
}: {
  children: ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <p className="text-small inline-flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pl-4 pr-3">
      <span>{children}</span>
      {href && linkLabel ? (
        <>
          <span aria-hidden="true" className="h-4 w-px bg-line" />
          <a
            href={href}
            className="inline-flex items-center gap-1 font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {linkLabel}
            <ArrowRight aria-hidden="true" size={14} />
          </a>
        </>
      ) : null}
    </p>
  );
}
