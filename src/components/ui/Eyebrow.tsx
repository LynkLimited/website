import type { ReactNode } from 'react';

export function Eyebrow({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="text-small inline-flex items-center gap-2 font-medium text-muted">
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </p>
  );
}
