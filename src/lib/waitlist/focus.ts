import type { MouseEvent } from 'react';

/** The hero form, or the confirmation that replaces it. It is the page's only form (R52). */
const WAITLIST = '#waitlist-hero, #waitlist-hero-done';

/**
 * Focuses the hero's phone field, or the hero confirmation once it has replaced the form. Join is
 * never dead (R36a): a field that already holds a number is still focused, keeping what was typed.
 */
export function focusWaitlist(doc: Document = document): void {
  const target =
    doc.querySelector<HTMLInputElement>('#waitlist-hero input[data-field=phone]') ??
    doc.getElementById('waitlist-hero-done');
  if (!target) return;
  const reduce = doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}

/** True when the hero form, or its confirmation, is in the document (the home page). */
export const onHomeWithForm = (doc: Document = document) => !!doc.querySelector(WAITLIST);

/**
 * Click handler for every Join link (nav, footer): intercepts only plain clicks, and only where the
 * form is on the page. Elsewhere, and for modified clicks, the link's own href does the work.
 */
export function joinClick(e: MouseEvent): void {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!onHomeWithForm()) return;
  e.preventDefault();
  focusWaitlist();
}
