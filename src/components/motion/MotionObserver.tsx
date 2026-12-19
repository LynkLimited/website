'use client';

import { useEffect } from 'react';

/**
 * The page's scroll-in motion (R83, Daniel: "micro animations... fun, relatable and friendly"),
 * kept for the Tickets section alone since R85. Each `[data-motion]` group gets `data-inview` once, as a sixth of the way
 * into the window; globals.css plays its parts from that. `<html data-motion-ready>` is what lets
 * the groups below the fold wait in their opening pose, so:
 * - without scripts, or under reduced motion, it is never set and everything simply sits in place;
 * - a group already on screen (or above it) when this runs is marked first, so it never waits.
 */
export function MotionObserver() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-motion]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-inview', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -16% 0px' },
    );
    const fold = window.innerHeight * 0.84;
    for (const group of groups) {
      if (group.getBoundingClientRect().top < fold) group.setAttribute('data-inview', '');
      else observer.observe(group);
    }
    document.documentElement.setAttribute('data-motion-ready', '');
    return () => observer.disconnect();
  }, []);
  return null;
}
