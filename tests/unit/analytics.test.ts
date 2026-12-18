import { afterEach, expect, it, vi } from 'vitest';
import { track } from '@/lib/analytics';

afterEach(() => {
  delete globalThis.plausible;
});

it('forwards events with props', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('waitlist_submit', { source: 'hero', locale: 'en' });
  expect(spy).toHaveBeenCalledWith('waitlist_submit', { props: { source: 'hero', locale: 'en' } });
});

it('never forwards anything that looks like a phone number', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('waitlist_error', { source: 'hero', note: '+250788123456', n: 250788123456 });
  expect(spy).toHaveBeenCalledWith('waitlist_error', { props: { source: 'hero' } });
  expect(JSON.stringify(spy.mock.calls)).not.toMatch(/\d{7,}/);
});

it('still sends the event, with empty props, when every prop is dropped', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('waitlist_error', { note: '0788123456' });
  expect(spy).toHaveBeenCalledWith('waitlist_error', { props: {} });
});

it('keeps short numbers', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('scroll_depth', { percent: 75 });
  expect(spy).toHaveBeenCalledWith('scroll_depth', { props: { percent: 75 } });
});

it('is a no-op without plausible', () => {
  delete globalThis.plausible;
  expect(() => track('scroll_depth')).not.toThrow();
});

it('never throws when plausible does', () => {
  globalThis.plausible = () => {
    throw new Error('blocked');
  };
  expect(() => track('scroll_depth')).not.toThrow();
});
