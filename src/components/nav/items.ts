export const NAV_ITEMS = ['save', 'invest', 'go-out', 'circles', 'security'] as const;
export type NavItem = (typeof NAV_ITEMS)[number];

/** Every section id the page renders. The only fragments the language switch may carry over. */
export const SECTION_IDS = [
  'top',
  'features',
  'circles',
  'invest',
  'save',
  'go-out',
  'how-it-works',
  'security',
  'faq',
  'join',
] as const;

/** `location.hash` is user-controlled: keep it only if it is exactly `#` plus a known section id. */
export function safeHash(hash: string): string {
  return (SECTION_IDS as readonly string[]).includes(hash.slice(1)) && hash[0] === '#' ? hash : '';
}

export const LANGUAGES = [
  { locale: 'en', name: 'English', code: 'EN' },
  { locale: 'rw', name: 'Ikinyarwanda', code: 'RW' },
  { locale: 'fr', name: 'Français', code: 'FR' },
] as const;
