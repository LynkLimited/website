import type { ReactNode } from 'react';

/**
 * Dark tones set a light focus ring and quieten the page rule: the light rule measures 3.92:1 on
 * green-900, green-50 at 10% about 1.33:1, close to the light sections' 1.14:1.
 */
const tones = {
  // Every section paints its own surface, so neighbours can differ (page.tsx sets the rhythm).
  default: 'bg-bg',
  tint: 'bg-green-50',
  // The subtle grey (Daniel: "vary the color... add subtle gray"): --surface, 150 16% 95%.
  mist: 'bg-surface',
  dark: 'bg-green-900 text-green-50 [--focus-ring:hsl(var(--green-300))] [--rule:hsl(var(--green-50)/0.1)]',
  darker:
    'bg-green-950 text-green-50 [--focus-ring:hsl(var(--green-300))] [--rule:hsl(var(--green-50)/0.1)]',
} as const;

export type SectionTone = keyof typeof tones;

export function Section({
  id,
  labelledBy,
  tone = 'default',
  className = '',
  outerClassName = '',
  children,
}: {
  id: string;
  labelledBy: string;
  tone?: keyof typeof tones;
  /** On the rail, inside: padding and layout. */
  className?: string;
  /** On the <section> itself: a surface treatment that spans the full width. */
  outerClassName?: string;
  children?: ReactNode;
}) {
  // The nav reads data-surface to turn light-on-dark over dark sections (NavBar.tsx).
  const dark = tone === 'dark' || tone === 'darker';
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-surface={dark ? 'dark' : undefined}
      className={`section ${tones[tone]} ${outerClassName}`.trim()}
    >
      <div className={`rail section-pad ${className}`}>{children}</div>
    </section>
  );
}
