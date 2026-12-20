/**
 * The live site's address, folder included, with no trailing slash. Canonical links, language
 * alternates, the sitemap and share images are all built on it, so a preview build still points
 * them at the live site. The GitHub Pages workflow passes configure-pages' base_url (R103).
 */
export const PRODUCTION_SITE_URL = 'https://lynklimited.github.io/website';

const SITE = /^https:\/\/[a-z0-9.-]+(?:\/[A-Za-z0-9_-]+)?$/;

export function assertSiteUrl(value: string | undefined): string {
  if (!value) return PRODUCTION_SITE_URL;
  const trimmed = value.endsWith('/') ? value.slice(0, -1) : value;
  if (!SITE.test(trimmed)) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be https://host or https://host/folder, like ${PRODUCTION_SITE_URL} (got ${JSON.stringify(value)}).`,
    );
  }
  return trimmed;
}

/** A build for a folder (basePath) must link to that folder; a root build may link anywhere. */
export function assertSiteMatchesBase(siteUrl: string, basePath: string): void {
  if (!basePath) return;
  const folder = new URL(siteUrl).pathname.replace(/\/$/, '');
  if (folder !== basePath) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL (${siteUrl}) must end in ${basePath}, the folder the site is built for.`,
    );
  }
}

export const SITE_URL = assertSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
