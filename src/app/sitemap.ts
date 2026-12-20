import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { languageAlternates } from '@/lib/seo/metadata';
import { sharePages } from '@/lib/seo/pages';
import { SITE_URL } from '@/lib/seo/site-url';

// Static export writes it once, at build time.
export const dynamic = 'force-static';

/** Every page in every language, each with its translations (out/sitemap.xml). */
export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    sharePages(locale).map((page) => ({
      url: `${SITE_URL}${page.path}`,
      ...(page.modified ? { lastModified: page.modified } : {}),
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(page)).map(([l, path]) => [l, `${SITE_URL}${path}`]),
        ),
      },
    })),
  );
}
