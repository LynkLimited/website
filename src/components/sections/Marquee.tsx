import { getTranslations } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import {
  marqueeBands,
  marqueeTones,
  type BandKey,
  type MarqueeCopy,
  type MarqueeItem,
} from './marquee-bands';
import { MarqueeRoot } from './MarqueeRoot';

/** Copies per band: the list, then two hidden copies, so the loop never shows a gap (globals.css). */
const COPIES = 3;

/** The logo's ring and dot, between phrases: the "link" itself, as punctuation. */
function LinkGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="marquee-link">
      <circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <circle cx="12" cy="12" r="3.7" fill="currentColor" />
    </svg>
  );
}

/**
 * Two bands of phrases about Lynk, in the three languages, moving opposite ways (spec §19.13).
 * Screen readers hear each band's list once: the copies that make the loop are aria-hidden.
 */
export function MarqueeView({
  locale,
  bands,
  labels,
}: {
  locale: Locale;
  bands: Record<BandKey, MarqueeItem[]>;
  labels: { pause: string; play: string };
}) {
  return (
    <MarqueeRoot labels={labels}>
      {(['a', 'b'] as const).map((key, index) => (
        <div
          key={key}
          data-marquee-band={key}
          className={`marquee-band ${marqueeTones[key].band} ${marqueeTones[key].text}`}
        >
          <div className="marquee-track" data-direction={index === 0 ? 'left' : 'right'}>
            {Array.from({ length: COPIES }, (_, copy) => (
              <ul
                key={copy}
                role="list"
                aria-hidden={copy > 0 ? 'true' : undefined}
                className="marquee-list"
              >
                {bands[key].map((item) => (
                  <li
                    key={item.text}
                    lang={item.lang === locale ? undefined : item.lang}
                    className="marquee-item"
                  >
                    {item.text}
                    <LinkGlyph />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </MarqueeRoot>
  );
}

/** Reads the `marquee` phrases from all three catalogues: the bands mix the languages. */
export async function Marquee({ locale }: { locale: Locale }) {
  const copy = Object.fromEntries(
    await Promise.all(
      routing.locales.map(async (l) => [l, (await getTranslations({ locale: l })).raw('marquee')]),
    ),
  ) as Record<Locale, MarqueeCopy>;
  return (
    <MarqueeView
      locale={locale}
      bands={marqueeBands(locale, copy)}
      labels={{ pause: copy[locale].pause, play: copy[locale].play }}
    />
  );
}
