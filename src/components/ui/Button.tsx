import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

type Common = {
  variant?: 'primary' | 'secondary';
  size?: 'lg' | 'md' | 'sm';
  tone?: 'light' | 'dark';
};
type AsLink = Common & { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
type AsButton = Common & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  // A bold pill, like the +250 chip and the pay marks (Daniel: "update the button").
  'group/button inline-flex items-center justify-center gap-2 rounded-full text-center font-semibold transition-[background-color,opacity,transform] duration-250 ease-in-out active:scale-[.99] disabled:pointer-events-none disabled:not-aria-busy:opacity-50 aria-busy:cursor-progress focus-ring';
const variants = {
  primary:
    'bg-green-500 text-green-950 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.28)] hover:bg-green-600',
  secondary: {
    light: 'border border-ink text-ink hover:bg-ink/[.04]',
    dark: 'border border-white text-white hover:bg-white/10',
  },
};
/**
 * Each size owns its padding. Heights are minimums, so a long label (French) can wrap.
 * `sm` is 36px to look at and 44px to hit: its ::after reaches 4px above and below.
 */
const sizes = {
  lg: 'min-h-12 px-5 py-3',
  md: 'min-h-11 px-5 py-2.5',
  sm: "relative h-9 px-4 text-ui after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
};

export function Button(props: AsLink | AsButton) {
  const { variant = 'primary', size = 'lg', tone = 'light', className = '' } = props;
  const look = variant === 'primary' ? variants.primary : variants.secondary[tone];
  const cls = `${base} ${look} ${sizes[size]} ${className}`;
  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { variant: _v, size: _s, tone: _t, className: _c, ...rest } = props;
    return <a {...rest} className={cls} />;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant: _v, size: _s, tone: _t, className: _c, type = 'button', ...rest } = props;
  return <button {...rest} type={type} className={cls} />;
}
