import type { ReactNode } from 'react';

const tones = {
  default: '',
  tint: 'bg-green-50',
  dark: 'bg-green-900 text-green-50 [--focus-ring:hsl(var(--green-300))]',
  darker: 'bg-green-950 text-green-50 [--focus-ring:hsl(var(--green-300))]',
} as const;

export function Section({
  id,
  labelledBy,
  tone = 'default',
  className = '',
  children,
}: {
  id: string;
  labelledBy: string;
  tone?: keyof typeof tones;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`section ${tones[tone]}`}>
      <div className={`rail section-pad ${className}`}>{children}</div>
    </section>
  );
}
