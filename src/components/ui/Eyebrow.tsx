import type { ReactNode } from 'react';

/**
 * A small label above a section heading. Use it above one section at most: an eyebrow on every
 * heading is a template tell that PRODUCT.md lists as an anti-reference (impeccable pass 1, P3-5).
 */
export function Eyebrow({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="text-small inline-flex items-center gap-2 font-medium text-muted">
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </p>
  );
}
