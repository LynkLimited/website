import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/site-url';

// Static export writes it once, at build time.
export const dynamic = 'force-static';

/**
 * out/robots.txt. Crawlers read it only at a domain's root, so under GitHub Pages' /website
 * folder it waits for a domain of Lynk's own; the sitemap it names works wherever it is.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
