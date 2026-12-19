// Stand-in until the designer's files arrive. The mark is the favicon's glyph (R60): head dot,
// the L, node dot, no ring. Daniel: it "looks kind of like a smile if you tilt your head".
const palette = {
  onLight: { dot: 'fill-green-500', stroke: 'stroke-green-500', word: 'text-ink' },
  onDark: { dot: 'fill-green-400', stroke: 'stroke-green-400', word: 'text-white' },
  // The footer's giant lockup, set into green-950 under a fade.
  onDarkDisplay: { dot: 'fill-green-400', stroke: 'stroke-green-400', word: 'text-white' },
  // The loader, inside a button or a line of text: it takes that text's colour.
  current: { dot: 'fill-current', stroke: 'stroke-current', word: '' },
};

export type LogoVariant = keyof typeof palette;

/** The mark alone, always decorative: whoever uses it names the whole (the Logo, or nothing). */
export function LogoMark({
  variant,
  className = '',
}: {
  variant: LogoVariant;
  className?: string;
}) {
  const p = palette[variant];
  return (
    // Same geometry as src/app/icon.svg (64-unit grid), cropped to the glyph.
    <svg viewBox="13 12.5 38.5 38" className={className} aria-hidden="true" focusable="false">
      {/* Named parts for the motion (R65, globals.css): the line measures 1 (pathLength). */}
      <circle data-logo-part="head" cx="18" cy="17.5" r="5" className={p.dot} />
      <path
        data-logo-part="stroke"
        d="M18 31v8a6.5 6.5 0 0 0 6.5 6.5H33"
        pathLength={1}
        fill="none"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={p.stroke}
      />
      <circle data-logo-part="node" cx="46.5" cy="45.5" r="5" className={p.dot} />
    </svg>
  );
}

/** The wordmark's own colour in each variant. */
export const wordTone = (variant: LogoVariant) => palette[variant].word;

/**
 * Mark 30px with a 24px wordmark, 32px with 26px from 1024px. The mark is nudged down (1px, then
 * 1.5px) so the L's foot sits on the wordmark's baseline; the ring hangs below it, as the "y" does.
 */
export function Logo({ variant, className = '' }: { variant: LogoVariant; className?: string }) {
  return (
    <span role="img" aria-label="Lynk" className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark variant={variant} className="h-6 w-auto -translate-y-[2px] lg:h-[26px]" />
      <span
        aria-hidden="true"
        className={`text-[1.5rem] font-bold leading-none tracking-[-0.02em] lg:text-[1.625rem] ${wordTone(variant)}`}
      >
        lynk
      </span>
    </span>
  );
}
