import { Bank, HardDrives, IdentificationBadge, LockKey } from '@phosphor-icons/react/ssr';
import type { ClaimFlags, ClaimKey } from '@/content/claims';

export type SecurityItem = {
  key: 'yourName' | 'licensed' | 'dataInRwanda' | 'locked';
  title: string;
  body: string;
  /** Shown only once this claim is true and written down (src/content/claims.ts). */
  claim?: ClaimKey;
};

const ICONS = {
  yourName: IdentificationBadge,
  licensed: Bank,
  dataInRwanda: HardDrives,
  locked: LockKey,
} as const;

/**
 * The security cards (Task 12): a card with a claim renders only when that claim's flag is true.
 * From 1024px they stretch to the photo beside them (R77): words at the top and the icon at the
 * foot, as in the bento, so titles and bodies line up across cards.
 */
export function SecurityCards({ items, flags }: { items: SecurityItem[]; flags: ClaimFlags }) {
  const shown = items.filter((item) => !item.claim || flags[item.claim]);
  return (
    <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:h-full">
      {shown.map(({ key, title, body }) => {
        const Icon = ICONS[key];
        return (
          // Each card's icon turns into place as the card comes into view, like a lock (R83).
          <li key={key} data-motion="">
            <article className="flex h-full flex-col rounded-2xl bg-green-950 p-6 sm:p-8">
              <span
                aria-hidden="true"
                data-m="lock"
                className="grid size-14 place-items-center rounded-full bg-green-500 text-green-950 lg:order-last lg:mt-auto"
              >
                <Icon size={28} weight="bold" />
              </span>
              <h3 className="text-card mt-6 font-bold [font-stretch:82%] text-white sm:mt-10 lg:mt-0">
                {title}
              </h3>
              <p className="text-body-fluid mt-2 max-w-[40ch] text-green-50/75 lg:mb-10">{body}</p>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
