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

it.each([
  '0788 123 456',
  '+250 788-123-456',
  '(078) 812-3456',
  '788.123.456',
  '0788\u00a0123\u00a0456',
])('drops phone numbers written with separators: %s', (note) => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('waitlist_error', { source: 'hero', note });
  expect(spy).toHaveBeenCalledWith('waitlist_error', { props: { source: 'hero' } });
  expect(JSON.stringify(spy.mock.calls).replace(/[\s\-.()/+]/g, '')).not.toMatch(/\d{7,}/);
});

it('passes short legitimate props through unchanged', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('language_change', { section: 'tickets', locale: 'rw' });
  expect(spy).toHaveBeenCalledWith('language_change', {
    props: { section: 'tickets', locale: 'rw' },
  });
});

it.each([
  ['en dash', '0788–123–456'],
  ['zero-width space', '0788\u200b123\u200b456'],
  ['underscore', '0788_123_456'],
  ['Arabic-Indic digits', '٠٧٨٨١٢٣٤٥٦'],
  ['full-width digits', '０７８８１２３４５６'],
  ['object value', { phone: '+250788123456' }],
  ['array value', ['0788', '123', '456']],
])('drops %s', (_name, note) => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('waitlist_error', { source: 'hero', note } as never);
  expect(spy).toHaveBeenCalledWith('waitlist_error', { props: { source: 'hero' } });
});

it.each([null, undefined, Object.create(null)])('never throws for props %s', (props) => {
  globalThis.plausible = vi.fn();
  expect(() => track('scroll_depth', props as never)).not.toThrow();
});

it('passes short string, number and boolean props through unchanged', () => {
  const spy = vi.fn();
  globalThis.plausible = spy;
  track('scroll_depth', { section: 'tickets', locale: 'rw', percent: 75, ok: true });
  expect(spy).toHaveBeenCalledWith('scroll_depth', {
    props: { section: 'tickets', locale: 'rw', percent: 75, ok: true },
  });
});
