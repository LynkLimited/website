import type { MouseEvent } from 'react';

const phoneIn = (doc: Document, id: string) =>
  doc.querySelector<HTMLInputElement>(`#${id} input[name=phone]`);

/** Focuses the hero field, or the final one when the hero already holds a number. */
export function focusWaitlist(doc: Document = document): void {
  const hero = phoneIn(doc, 'waitlist-hero');
  const final = phoneIn(doc, 'waitlist-final');
  const target = hero?.value && final ? final : (hero ?? final);
  if (!target) return;
  const reduce = doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}

/** True when the home page's hero form is in the document, so Join can focus it instead of linking. */
export const onHomeWithForm = (doc: Document = document) => !!doc.getElementById('waitlist-hero');

/** Click handler for a Join link: intercepts only where the form is on this page. */
export function joinClick(e: MouseEvent): void {
  if (!onHomeWithForm()) return;
  e.preventDefault();
  focusWaitlist();
}
