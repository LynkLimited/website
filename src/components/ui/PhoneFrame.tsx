import type { ReactNode } from 'react';

export function PhoneFrame({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-[32px] border border-line bg-white">
      <figcaption className="sr-only">{label}</figcaption>
      <div data-mockup inert aria-hidden="true">
        {children}
      </div>
    </figure>
  );
}
