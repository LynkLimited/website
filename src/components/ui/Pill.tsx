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
            className="relative inline-flex items-center gap-1 font-medium text-ink after:absolute after:-inset-x-3 after:-inset-y-3.5 after:content-[''] focus-ring"
          >
            {linkLabel}
            <ArrowRight aria-hidden="true" size={14} />
          </a>
        </>
      ) : null}
    </p>
  );
}
