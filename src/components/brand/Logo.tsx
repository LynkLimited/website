// Stand-in traced from the prototype wordmark until the designer's files arrive.
const palette = {
  onLight: {
    dot: 'fill-green-500',
    stroke: 'stroke-green-500',
    ring: 'stroke-line',
    word: 'text-ink',
  },
  onDark: {
    dot: 'fill-green-400',
    stroke: 'stroke-green-400',
    ring: 'stroke-green-800',
    word: 'text-white',
  },
};

export function Logo({
  variant,
  className = '',
}: {
  variant: 'onLight' | 'onDark';
  className?: string;
}) {
  const p = palette[variant];
  return (
    <span role="img" aria-label="Lynk" className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="20 20 350 330" className="h-7 w-auto" aria-hidden="true" focusable="false">
        <circle cx="262" cy="244" r="92" fill="none" strokeWidth="18" className={p.ring} />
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
      <span aria-hidden="true" className={`text-[22px] font-bold leading-none ${p.word}`}>
        lynk
      </span>
    </span>
  );
}
