// Stand-in traced from the prototype wordmark until the designer's files arrive. Sizes and the
// baseline rule follow impeccable pass 1 and carry over to the final artwork.
//
// The ring is the "link": a tint of the mark's own green (green-300 on light, green-700 on dark)
// so it reads as part of the mark at nav size. It is drawn first, so the L's arm ends inside it.
const palette = {
  onLight: {
    dot: 'fill-green-500',
    stroke: 'stroke-green-500',
    ring: 'stroke-green-300',
    word: 'text-ink',
  },
  onDark: {
    dot: 'fill-green-400',
    stroke: 'stroke-green-400',
    ring: 'stroke-green-700',
    word: 'text-white',
  },
};

/**
 * Mark 30px with a 24px wordmark, 32px with 26px from 1024px. The mark is nudged down (1px, then
 * 1.5px) so the L's foot sits on the wordmark's baseline; the ring hangs below it, as the "y" does.
 */
export function Logo({
  variant,
  className = '',
}: {
  variant: 'onLight' | 'onDark';
  className?: string;
}) {
  const p = palette[variant];
  return (
    <span role="img" aria-label="Lynk" className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="37 29 323 313"
        className="h-[30px] w-auto translate-y-px lg:h-8 lg:translate-y-[1.5px]"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="262" cy="244" r="84" fill="none" strokeWidth="28" className={p.ring} />
        <circle cx="70" cy="62" r="33" className={p.dot} />
        <path
          d="M70 143V200a44 44 0 0 0 44 44h67"
          fill="none"
          strokeWidth="52"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={p.stroke}
        />
        <circle cx="262" cy="244" r="33" className={p.dot} />
      </svg>
      <span
        aria-hidden="true"
        className={`text-[1.5rem] font-bold leading-none tracking-[-0.02em] lg:text-[1.625rem] ${p.word}`}
      >
        lynk
      </span>
    </span>
  );
}
