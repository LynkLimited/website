import { expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import { sharePages } from '@/lib/seo/pages';

/**
 * The list scripts/build-og.mjs draws from: every page's card and its file. `npm run og` refreshes
 * it (vitest -u) and then draws the cards, so a page's words and its card never drift apart.
 */
it('assets-src/og/cards.json lists every card the pages ask for', async () => {
  const cards = routing.locales.flatMap((l) =>
    sharePages(l).map((p) => ({ file: p.image.file, key: p.key, ...p.card })),
  );
  await expect(`${JSON.stringify(cards, null, 2)}\n`).toMatchFileSnapshot(
    '../../assets-src/og/cards.json',
  );
});
