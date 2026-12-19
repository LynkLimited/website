import { LogoMark, wordTone } from './Logo';

/**
 * The footer's closing lockup (spec §19.12): the nav logo, scaled to fill the rail and set into
 * the background with a fade. Decoration only: the named logo is the one in the nav.
 *
 * Sizes are the nav logo's, in em of the wordmark (26px there): mark 32px = 1.2308em, nudge 1.5px
 * = 0.0577em. Only the gap is tighter (0.16em, not 0.3846em), as display type wants. The lockup
 * is then 3.257em wide (measured in Satoshi 700), so 30.4cqi fills 99% of the rail at any width;
 * globals.css clips the rest, so it can never scroll the page sideways.
 */
export function GiantWordmark({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" data-giant-wordmark="" className={`giant-wordmark ${className}`}>
      <div className="giant-wordmark-lockup">
        <LogoMark
          variant="onDarkDisplay"
          className="h-[1.2308em] w-auto shrink-0 translate-y-[0.0577em]"
        />
        <span className={`font-bold leading-none tracking-[-0.02em] ${wordTone('onDarkDisplay')}`}>
          lynk
        </span>
      </div>
    </div>
  );
}
