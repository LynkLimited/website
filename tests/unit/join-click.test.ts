import type { MouseEvent } from 'react';
import { expect, it, vi } from 'vitest';
import { joinClick } from '@/lib/waitlist/focus';

const click = (over: Partial<MouseEvent>) =>
  ({
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...over,
  }) as MouseEvent;

it.each([
  { metaKey: true },
  { ctrlKey: true },
  { shiftKey: true },
  { altKey: true },
  { button: 1 },
])('does not intercept %o', (over) => {
  const preventDefault = vi.fn();
  joinClick(click({ ...over, preventDefault }));
  expect(preventDefault).not.toHaveBeenCalled();
});
