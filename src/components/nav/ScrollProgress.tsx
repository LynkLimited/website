'use client';

import { useEffect, useRef } from 'react';

/**
 * How far is left to read (R68, Daniel): a straight line down the right gutter, started by a dot
 * and ended by one, drawn in the logo's green. It reads the page above the footer, eases toward
 * the scroll each frame (so a fling never jumps it), and steps aside when the footer arrives, as
 * the nav does. The look is in globals.css; this only sets --progress and data-hidden.
 *
 * Decoration: the browser's own scroll position already says the same to assistive tech.
 */
export function ScrollProgress() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let shown = 0;
    let hidden = false;
    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      let target = 1;
      let atFooter = false;
      const footer = document.getElementById('site-footer');
      if (footer) {
        const top = footer.getBoundingClientRect().top;
        atFooter = top <= (document.getElementById('site-nav')?.offsetHeight ?? 0);
        // Whole when the footer's top meets the window's bottom: the page above it is read.
        const end = top + y - window.innerHeight;
        target = end <= 0 ? 1 : Math.min(1, Math.max(0, y / end));
      }
      shown = still.matches ? target : shown + (target - shown) * 0.2;
      if (Math.abs(target - shown) < 0.001) shown = target;
      el.style.setProperty('--progress', shown.toFixed(4));
      if (atFooter !== hidden) {
        hidden = atFooter;
        el.dataset.hidden = String(atFooter);
      }
      if (shown !== target) frame = requestAnimationFrame(paint);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={root}
      data-scroll-progress=""
      data-hidden="false"
      aria-hidden="true"
      className="scroll-progress"
    >
      <span data-progress-part="track" className="scroll-progress-bar scroll-progress-track" />
      <span data-progress-part="line" className="scroll-progress-bar scroll-progress-line" />
      <span data-progress-part="head" className="scroll-progress-dot scroll-progress-head" />
      <span data-progress-part="end" className="scroll-progress-dot scroll-progress-end" />
    </div>
  );
}
