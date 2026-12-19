import { LogoMark } from './Logo';

/**
 * Lynk's loading indicator (R68, Daniel): the footer's play on a loop. The first dot holds, the
 * line draws to the last dot, then retracts, and draws again, for as long as the wait lasts.
 * It takes the colour of the text around it. Under reduced motion it is the whole mark, still.
 * Decorative: whatever is waiting says so in words ("Joining…").
 */
export function LogoLoader({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <span data-logo-loader="" aria-hidden="true" className="logo-loader inline-flex">
      <LogoMark variant="current" className={className} />
    </span>
  );
}
