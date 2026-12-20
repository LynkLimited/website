import type { Locale } from '@/i18n/routing';

/**
 * A blog post's body (R97): paragraphs, section headings, bullet lists and numbered steps, in the
 * same order and number in every language, so the three read as one post. Franc amounts are
 * {tokens} in the text and numbers in `amounts`, written the way each language writes francs
 * (formatRwf) when the page is built.
 */
export type Block = { p: string } | { h: string } | { list: string[] } | { steps: string[] };

export type PostText = {
  amounts: Record<string, number>;
  body: Record<Locale, Block[]>;
};

export const blockText = (b: Block): string[] =>
  'p' in b ? [b.p] : 'h' in b ? [b.h] : 'list' in b ? b.list : b.steps;

/** Minutes to read, at 200 words a minute, rounded up: never less than one. */
export function readingMinutes(body: readonly Block[]): number {
  const words = body.flatMap(blockText).join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
