import type { PostId } from '../blog';
import type { PostText } from './block';
import { ikimina } from './ikimina';
import { sharesBonds } from './shares-bonds';
import { splitTickets } from './split-tickets';
import { weeklySaving } from './weekly-saving';

export { blockText, readingMinutes, type Block, type PostText } from './block';

/**
 * The four posts (R97). Daniel: "yes, write the four blog posts". Plain, useful, and about Lynk
 * only in what the home page already says, in the future tense: no fund, no returns, no partner
 * names, and the investing post carries the site's risk line and broker sentence word for word.
 * The Kinyarwanda and French want a native reader before launch, like the rest of the site.
 */
export const POST_BODIES = {
  ikimina,
  'shares-bonds': sharesBonds,
  'weekly-saving': weeklySaving,
  'split-tickets': splitTickets,
} satisfies Record<PostId, PostText>;
