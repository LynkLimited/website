import { jsonLdHtml } from '@/lib/seo/json-ld';

/** Structured data for search engines, as Next's JSON-LD guide shows it, with "<" escaped. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />
  );
}
