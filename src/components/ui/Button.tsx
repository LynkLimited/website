import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

type Common = { variant?: 'primary' | 'secondary'; size?: 'lg' | 'md' };
type AsLink = Common & { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
type AsButton = Common & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-5 font-medium transition-[background-color,transform] duration-250 ease-in-out active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700';
const variants = {
  primary: 'bg-green-500 text-green-950 hover:bg-green-600',
  secondary: 'border border-ink text-ink',
};
const sizes = { lg: 'h-12', md: 'h-11 lg:h-10' };

export function Button(props: AsLink | AsButton) {
  const { variant = 'primary', size = 'lg', className = '' } = props;
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { variant: _v, size: _s, className: _c, ...rest } = props;
    return <a {...rest} className={cls} />;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant: _v, size: _s, className: _c, type = 'button', ...rest } = props;
  return <button {...rest} type={type} className={cls} />;
}
