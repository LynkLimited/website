import type { Metadata } from 'next';
import Link from 'next/link';
import { withBase } from '@/lib/base-path';
import { pageMetadata } from '@/lib/seo/metadata';
import { sharePage } from '@/lib/seo/pages';

// The address shared most (…/website/): it shows the English home page's title and card, and
// names /en/ as the page to index.
export const metadata: Metadata = pageMetadata(sharePage('en', 'home'));

// A static host can't redirect, and redirect() under `output: 'export'` only emits a client-side
// error shell. This page is outside [locale], so it renders its own document.
export default function Home() {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content={`0;url=${withBase('/en/')}`} />
      </head>
      <body>
        <Link href="/en/">Lynk</Link>
      </body>
    </html>
  );
}
