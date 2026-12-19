import type { ReactNode } from 'react';
import { ArrowRight } from '@phosphor-icons/react/ssr';

export function Pill({
  children,
  href,
  linkLabel,
  icon,
}: {
  children: ReactNode;
  href?: string;
  linkLabel?: string;
  /** A small leading mark, such as a flag. Decorative: it must be aria-hidden itself. */
  icon?: ReactNode;
}) {
  return (
    <p
      className={`text-small inline-flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pr-3 ${icon ? 'pl-1.5' : 'pl-4'}`}
    >
      <span className="inline-flex items-center gap-2">
        {icon}
        {children}
      </span>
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
