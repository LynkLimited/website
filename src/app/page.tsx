import { withBase } from '@/lib/base-path';
import Link from 'next/link';

// A static host can't redirect, and redirect() under `output: 'export'` only emits a client-side
// error shell. This page is outside [locale], so it renders its own document.
export default function Home() {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content={`0;url=${withBase('/en/')}`} />
        <title>Lynk</title>
      </head>
      <body>
        <Link href="/en/">Lynk</Link>
      </body>
    </html>
  );
}
