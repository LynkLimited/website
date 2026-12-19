import type { ReactNode } from 'react';

/**
 * A white card. It resets the focus ring to green-700 (5.2:1 on white): inside a dark section the
 * inherited ring is green-300, which is only about 1.6:1 on white.
 */
export function Card({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div
      className={`rounded-xl border border-line bg-white [--focus-ring:hsl(var(--green-700))] ${className}`}
    >
      {children}
    </div>
  );
}
