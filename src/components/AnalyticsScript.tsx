import { site } from '@/content/site';

// Plausible is the only third-party script, and only loads when its URL is set and is https.
export function AnalyticsScript() {
  const src = process.env.NEXT_PUBLIC_ANALYTICS_SRC;
  if (!src) return null;
  try {
    if (new URL(src).protocol !== 'https:') return null;
  } catch {
    return null;
  }
  return <script defer data-domain={new URL(site.url).host} src={src} />;
}
