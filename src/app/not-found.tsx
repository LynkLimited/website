import Link from 'next/link';
import { archivo } from './fonts';
import '@/styles/globals.css';

// Unknown URLs fall outside [locale], so this renders its own document.
export default function NotFound() {
  return (
    <html lang="en">
      <body className={`${archivo.variable} font-sans bg-bg text-body`}>
        <main>
          <h1>Page not found</h1>
          <ul>
            <li>
              <Link href="/en/">English</Link>
            </li>
            <li>
              <Link href="/rw/">Ikinyarwanda</Link>
            </li>
            <li>
              <Link href="/fr/">Français</Link>
            </li>
          </ul>
        </main>
      </body>
    </html>
  );
}
