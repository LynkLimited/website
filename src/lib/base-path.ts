/**
 * The folder the site is served from (R103). Empty at a domain's root: the local preview and the
 * e2e suite. '/website' on GitHub Pages, where the workflow passes it as NEXT_PUBLIC_BASE_PATH.
 * next/link adds it to links by itself; image sources, plain <a> links and the root redirect are
 * written by hand and go through withBase. scripts/check-base-path.mjs checks the built pages.
 */
const FOLDER = /^\/[A-Za-z0-9_-]+$/;

/** Called from next.config.ts with the raw value: returns it, or throws. */
export function assertBasePath(value: string | undefined): string {
  if (!value) return '';
  if (!FOLDER.test(value)) {
    throw new Error(
      `NEXT_PUBLIC_BASE_PATH must be empty or one folder after a slash, like /website (got ${JSON.stringify(value)}).`,
    );
  }
  return value;
}

export const joinBase = (base: string, path: string): string => `${base}${path}`;

/** Fixed at build time: Next inlines the NEXT_PUBLIC_ value. */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** A root path ('/images/…', '/en/') as the browser must ask for it. */
export const withBase = (path: string): string => joinBase(BASE_PATH, path);
