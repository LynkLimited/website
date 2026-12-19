import { GiantWordmarkMotion } from './GiantWordmarkMotion';
import { LogoMark, wordTone } from './Logo';

/**
 * The footer's closing lockup (spec §19.12): the nav logo, scaled to fill the rail and set into
 * the background with a fade. Decoration only: the named logo is the one in the nav.
 *
 * Sizes are the nav logo's, in em of the wordmark (26px there): mark 26px = 1em, lifted 2px =
 * 0.0769em so the L's foot sits on the baseline. Only the gap is tighter (0.16em, not 0.3846em),
 * as display type wants. globals.css sizes the lockup to fill the rail and clips the rest, so it
 * can never scroll the page sideways.
 */
export function GiantWordmark({ className = '' }: { className?: string }) {
  return (
    <GiantWordmarkMotion className={`giant-wordmark ${className}`}>
      <div className="giant-wordmark-lockup">
        <LogoMark
          variant="onDarkDisplay"
          className="h-[1em] w-auto shrink-0 -translate-y-[0.0769em]"
        />
        <span className={`font-bold leading-none tracking-[-0.02em] ${wordTone('onDarkDisplay')}`}>
          lynk
        </span>
      </div>
    </GiantWordmarkMotion>
  );
}
