import type { ReactNode } from 'react';
import { claims, type ClaimFlags, type ClaimKey } from '@/content/claims';

export function Gate({
  claim,
  flags = claims,
  children,
}: {
  claim: ClaimKey;
  flags?: ClaimFlags;
  children: ReactNode;
}) {
  return flags[claim] ? <>{children}</> : null;
}
