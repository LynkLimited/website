'use client';

import { useEffect } from 'react';

/**
 * In-page links glide (R89, Daniel: "smooth scroll to that point rather than just appearing").
 * Marks <html data-smooth-scroll> once the page has loaded, and globals.css turns on the
 * browser's own smooth scrolling from then. The browser keeps doing everything else a link to
 * #section does: the address, focus (the skip link), back and forward. Not before load, so
 * arriving at a /#section link lands straight there instead of gliding down the page; not under
 * reduced motion (the CSS asks); and without scripts, links simply jump.
 */
export function SmoothScroll() {
  useEffect(() => {
    const on = () => document.documentElement.setAttribute('data-smooth-scroll', '');
    if (document.readyState === 'complete') on();
    else window.addEventListener('load', on, { once: true });
    return () => window.removeEventListener('load', on);
  }, []);
  return null;
}
