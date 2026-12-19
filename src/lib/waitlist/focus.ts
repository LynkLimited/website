import type { MouseEvent } from 'react';

const WAITLIST = '#waitlist-hero, #waitlist-hero-done, #waitlist-final, #waitlist-final-done';

const phoneIn = (doc: Document, id: string) =>
  doc.querySelector<HTMLInputElement>(`#${id} input[data-field=phone]`);

/**
 * Focuses the hero field, or the hero confirmation once it has replaced the form. The final form
 * takes over when the hero holds a number already, or when there is no hero.
 */
export function focusWaitlist(doc: Document = document): void {
  const heroInput = phoneIn(doc, 'waitlist-hero');
  const finalTarget = phoneIn(doc, 'waitlist-final') ?? doc.getElementById('waitlist-final-done');
  const heroTarget = heroInput ?? doc.getElementById('waitlist-hero-done');
  const target = heroTarget && !heroInput?.value ? heroTarget : (finalTarget ?? heroTarget);
  if (!target) return;
  const reduce = doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}

/** True when one of this page's waitlist forms, or its confirmation, is in the document. */
export const onHomeWithForm = (doc: Document = document) => !!doc.querySelector(WAITLIST);

/** Click handler for a Join link: intercepts only plain clicks, and only where a form is present. */
export function joinClick(e: MouseEvent): void {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (!onHomeWithForm()) return;
  e.preventDefault();
  focusWaitlist();
}
