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
          {/*
            A capsule inside the pill: the focus ring follows its rounding, the negative margins keep
            the layout, and the ::after makes the hit area 48px tall.
          */}
          <a
            href={href}
            className="group relative -mx-2 -my-1 inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-ink transition-colors duration-250 ease-in-out hover:text-green-700 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] focus-ring"
          >
            {linkLabel}
            <ArrowRight
              aria-hidden="true"
              size={14}
              className="transition-transform duration-250 ease-in-out group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </a>
        </>
      ) : null}
    </p>
  );
}
