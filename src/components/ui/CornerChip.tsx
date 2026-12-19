import { ArrowUpRight } from '@phosphor-icons/react/ssr';

/**
 * 28px chip. Its ::after is the hit area: 44px around the chip, or, with `stretch`, the whole of
 * the nearest positioned ancestor (a bento card, R83: the entire card is the link).
 */
export function CornerChip({
  href,
  label,
  stretch = false,
}: {
  href: string;
  label: string;
  stretch?: boolean;
}) {
  const hit = stretch
    ? "after:absolute after:inset-0 after:z-10 after:rounded-2xl after:content-['']"
    : "relative after:absolute after:-inset-2 after:content-['']";
  return (
    <a
      href={href}
      aria-label={label}
      data-corner-chip=""
      className={`inline-flex size-7 items-center justify-center rounded-md bg-green-50 text-green-950 focus-ring ${hit}`}
    >
      <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}
