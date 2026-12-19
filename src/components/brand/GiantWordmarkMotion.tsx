'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** 0 to 1 across [from, to]. */
const seg = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * How far behind the scroll the drawing follows, in ms. Long enough to turn a mouse wheel's
 * 100px notches into one glide, short enough to feel attached to the finger.
 */
const LAG = 110;

/**
 * The giant wordmark's root (R82, Daniel): the logo draws with the scroll. Its run starts as the
 * mark's top edge enters the window and ends at the very end of the page: the first dot, the
 * line, then the last dot on the way down, and the same backwards on the way up.
 *
 * The header's pattern (NavBar.tsx): one passive scroll listener, at most one paint a frame. The
 * drawing eases toward the scroll position instead of jumping to it, and writes three numbers on
 * this element (--logo-head, --logo-draw, --logo-node) that globals.css turns into the parts'
 * scale and stroke: no React render per frame. Under reduced motion it does nothing, and the CSS
 * shows the mark whole.
 */
export function GiantWordmarkMotion({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let target = 0;
    let current = 0;
    let frame = 0;
    let last = 0;

    const measure = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const start = top - window.innerHeight;
      // 2px short of the bottom: fractional scroll positions never quite reach it.
      const end = document.documentElement.scrollHeight - window.innerHeight - 2;
      target = end > start ? seg(window.scrollY, start, end) : top < window.innerHeight ? 1 : 0;
    };
    const paint = (p: number) => {
      el.style.setProperty('--logo-head', easeOut(seg(p, 0, 0.22)).toFixed(4));
      el.style.setProperty('--logo-draw', smooth(seg(p, 0.14, 0.88)).toFixed(4));
      el.style.setProperty('--logo-node', easeOut(seg(p, 0.84, 1)).toFixed(4));
    };
    const tick = (now: number) => {
      // A long gap (a background tab, a slow frame) counts as one frame, so nothing jumps.
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      current += (target - current) * (1 - Math.exp(-dt / LAG));
      if (Math.abs(target - current) < 0.0005) current = target;
      paint(current);
      frame = current === target ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    };
    const onScroll = () => {
      measure();
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // First paint lands where the page already is: a reload at the bottom shows it drawn.
    measure();
    current = target;
    paint(current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" data-giant-wordmark="" className={className}>
      {children}
    </div>
  );
}
