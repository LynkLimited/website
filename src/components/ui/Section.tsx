import type { ReactNode } from 'react';

/**
 * Dark tones set a light focus ring and quieten the page rule: the light rule measures 3.92:1 on
 * green-900, green-50 at 10% about 1.33:1, close to the light sections' 1.14:1.
 */
const tones = {
  default: '',
  tint: 'bg-green-50',
  dark: 'bg-green-900 text-green-50 [--focus-ring:hsl(var(--green-300))] [--rule:hsl(var(--green-50)/0.1)]',
  darker:
    'bg-green-950 text-green-50 [--focus-ring:hsl(var(--green-300))] [--rule:hsl(var(--green-50)/0.1)]',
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
