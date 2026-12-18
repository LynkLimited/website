import type { ReactNode } from 'react';
import { satoshi } from './fonts';
import '@/styles/globals.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${satoshi.variable} font-sans bg-bg text-body`}>{children}</body>
    </html>
  );
}
