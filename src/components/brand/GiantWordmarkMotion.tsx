'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * The giant wordmark's root: sets `data-play` once a third of it is in view, and the CSS plays
 * the logo's three beats (R65, globals.css). Once only: scrolling back up doesn't replay it.
 */
export function GiantWordmarkMotion({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPlay(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-giant-wordmark=""
      data-play={play ? '' : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
