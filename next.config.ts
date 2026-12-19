import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { assertWaitlistEnv } from './src/lib/waitlist/config';

assertWaitlistEnv({
  endpoint: process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT,
  preview: process.env.LYNK_PREVIEW,
  nodeEnv: process.env.NODE_ENV,
});

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: 'export',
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
