import type { ReactNode } from 'react';
import { site } from '@/content/site';

export const inlineLink = 'focus-ring font-medium text-ink underline underline-offset-2';

/** The press email and phone, written out, as links for {email} and {phone}. */
export const contactLinks = {
  email: (
    <a href={`mailto:${site.contactEmail}`} translate="no" className={inlineLink}>
      {site.contactEmail}
    </a>
  ),
  phone: (
    <a
      href={`tel:${site.contactPhone.replace(/\s/g, '')}`}
      translate="no"
      className={`${inlineLink} whitespace-nowrap`}
    >
      {site.contactPhone}
    </a>
  ),
};

/**
 * The frame of the blog, press and press kit pages (R96): in the rail, clear of the nav, a title
 * and a lead at a readable measure, then the page.
 */
export function PageFrame({
  title,
  lead,
  children,
}: {
  title: string;
  lead: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rail section-pad min-h-dvh !pt-[calc(var(--nav-h)+clamp(40px,8vw,96px))]">
      <header className="max-w-[44rem]">
        <h1 className="text-section text-ink">{title}</h1>
        <p className="text-lead mt-6 text-body">{lead}</p>
      </header>
      <div className="mt-[clamp(40px,6vw,72px)]">{children}</div>
    </div>
  );
}
