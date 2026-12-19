import type { Locale } from '@/i18n/routing';

/**
 * The privacy notice and the terms (R84): each a title, a one-paragraph summary and numbered
 * sections of paragraphs and lists. Text may carry links as tokens, filled in by LegalPage.tsx
 * from site.ts: {email}, {phone}, {address}, and {privacy} or {terms} for the other document.
 */
export type LegalBlock = string | { list: string[] };
export type LegalSection = { id: string; heading: string; body: LegalBlock[] };
export type LegalDoc = { title: string; summary: string; sections: LegalSection[] };
export type LegalDocs = Record<Locale, LegalDoc>;

/** When both documents last changed: shown at the top of each, in the page's language. */
export const LEGAL_UPDATED = '2026-12-20';
