import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { assertBasePath } from './src/lib/base-path';
import { assertSiteMatchesBase, assertSiteUrl } from './src/lib/seo/site-url';
import { assertWaitlistEnv } from './src/lib/waitlist/config';

assertWaitlistEnv({
  endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT,
  preview: process.env.LYNK_PREVIEW,
  nodeEnv: process.env.NODE_ENV,
});

const withNextIntl = createNextIntlPlugin();

// '' at a domain's root; '/website' when the GitHub Pages workflow builds it (R103).
const basePath = assertBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
// Canonical links, the sitemap and share cards point at the live site, folder included.
assertSiteMatchesBase(assertSiteUrl(process.env.NEXT_PUBLIC_SITE_URL), basePath);

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ['@phosphor-icons/react'],
  },
  turbopack: {
    // Explicit, so a stray lockfile in a parent folder isn't considered for the workspace root.
    root: import.meta.dirname,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
