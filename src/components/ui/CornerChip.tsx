import { ArrowUpRight } from '@phosphor-icons/react/ssr';

/** 28px chip; the ::after widens the hit area to 44px for touch. */
export function CornerChip({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="relative inline-flex size-7 items-center justify-center rounded-md bg-green-50 text-green-950 after:absolute after:-inset-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}
