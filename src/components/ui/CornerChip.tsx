import { ArrowUpRight } from '@phosphor-icons/react/ssr';

/**
 * 28px chip. Its ::after is the hit area: 44px around the chip, or, with `stretch`, the whole of
 * the nearest positioned ancestor (a bento card, R83: the entire card is the link).
 *
 * R85: the link itself never moves, because a transform on it would shrink that hit area to the
 * chip. Its face is what grows under a mouse, and the face holds two arrows in one grid cell: the
 * one you see, and a twin waiting below-left that slides in as the first flies out (globals.css).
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
      className={`inline-flex size-7 shrink-0 rounded-md focus-ring ${hit}`}
    >
      <span
        data-chip-face=""
        className="grid size-full place-items-center overflow-hidden rounded-md bg-green-50 text-green-950"
      >
        <ArrowUpRight data-arrow="out" aria-hidden="true" size={16} className="[grid-area:1/1]" />
        <ArrowUpRight data-arrow="in" aria-hidden="true" size={16} className="[grid-area:1/1]" />
      </span>
    </a>
  );
}
