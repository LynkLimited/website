'use client';

import { Pause, Play } from '@phosphor-icons/react';
import { useState, useSyncExternalStore, type ReactNode } from 'react';

const noSubscription = () => () => {};

/**
 * The marquee's root and its pause control (WCAG 2.2.2). The bands themselves are CSS only.
 *
 * `data-state` drives the CSS: `auto` moves, but stops on hover and while keyboard focus is
 * inside; `paused` stays still; `playing` moves even while the button keeps focus. The button is
 * rendered `hidden` until scripts run, so a page without JavaScript never offers a dead control.
 */
export function MarqueeRoot({
  labels,
  children,
}: {
  labels: { pause: string; play: string };
  children: ReactNode;
}) {
  const [state, setState] = useState<'auto' | 'paused' | 'playing'>('auto');
  const scripted = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const paused = state === 'paused';
  return (
    <div data-marquee="" data-state={state} className="marquee">
      <button
        type="button"
        data-marquee-toggle=""
        hidden={!scripted}
        aria-label={paused ? labels.play : labels.pause}
        onClick={() => setState(paused ? 'playing' : 'paused')}
        className="marquee-toggle focus-ring"
      >
        <span className="marquee-toggle-disc">
          {paused ? (
            <Play size={16} weight="fill" aria-hidden="true" />
          ) : (
            <Pause size={16} weight="fill" aria-hidden="true" />
          )}
        </span>
      </button>
      {children}
    </div>
  );
}
