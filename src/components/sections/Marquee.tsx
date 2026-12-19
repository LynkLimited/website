import {
  CaretDown,
  CaretUp,
  ChartLineUp,
  DeviceMobile,
  MapPin,
  PiggyBank,
  Sparkle,
  Ticket,
  UsersThree,
} from '@phosphor-icons/react/ssr';
import { getTranslations } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { formatChange, formatRwf } from '@/lib/format';
import {
  examplePositions,
  marqueeGroups,
  marqueeTone,
  stockTone,
  type GroupKey,
  type MarqueeCopy,
  type MarqueeGroup,
} from './marquee-bands';
import { MarqueeRoot } from './MarqueeRoot';

/** Copies of the list: the list, then two hidden copies, so the loop never shows a gap (globals.css). */
const COPIES = 3;

/** Each group opens with its icon, sun on a green-950 disc. */
const icons: Record<GroupKey, typeof PiggyBank> = {
  save: PiggyBank,
  invest: ChartLineUp,
  goOut: Ticket,
  builtIn: MapPin,
  ikimina: UsersThree,
  comingSoon: Sparkle,
  phone: DeviceMobile,
};

/** The pattern tiles that close each group, in turn: geometric motifs on the accent fills. */
const PATTERNS = ['dots', 'zigzag', 'smile', 'waves'] as const;
type Pattern = (typeof PATTERNS)[number];

function PatternArt({ pattern }: { pattern: Pattern }) {
  const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  switch (pattern) {
    case 'dots':
      return (
        <g fill="currentColor">
          {[9, 17, 25, 33].map((x) => (
            <circle key={`a${x}`} cx={x} cy={7} r={1.9} />
          ))}
          {[13, 21, 29].map((x) => (
            <circle key={`b${x}`} cx={x} cy={14} r={1.9} />
          ))}
        </g>
      );
    case 'zigzag':
      return <polyline points="6,13.5 12,6.5 18,13.5 24,6.5 30,13.5 36,6.5" {...line} />;
    case 'smile':
      // The logo's glyph (R60): dot, L, dot.
      return (
        <svg x="12" y="1" width="18" height="18" viewBox="13 12.5 38.5 38">
          <circle cx="18" cy="17.5" r="5" fill="currentColor" />
          <path d="M18 31v8a6.5 6.5 0 0 0 6.5 6.5H33" {...line} strokeWidth={7.5} />
          <circle cx="46.5" cy="45.5" r="5" fill="currentColor" />
        </svg>
      );
    case 'waves':
      return <path d="M5 10q4-6 8 0t8 0 8 0 8 0" {...line} />;
  }
}

function PatternTile({ pattern }: { pattern: Pattern }) {
  return (
    <span data-marquee-pattern={pattern} aria-hidden="true" className="marquee-pattern">
      <svg viewBox="0 0 42 20" focusable="false">
        <PatternArt pattern={pattern} />
      </svg>
    </span>
  );
}

function GroupIcon({ group }: { group: GroupKey }) {
  const Icon = icons[group];
  return (
    <span data-marquee-icon={group} aria-hidden="true" className="marquee-icon">
      <Icon weight="bold" />
    </span>
  );
}

/** A small line chart of the move: rising or falling, drawn in the move's colour. */
function Sparkline({ down }: { down: boolean }) {
  return (
    <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false" className="marquee-spark">
      <polyline
        points={down ? '1,3 5,5 9,4 13,8 17,7 23,10' : '1,10 5,8 9,9 13,5 17,6 23,2'}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The example positions, always under the "Example" tag: each company's logo, its ticker (its
 * full name for screen readers), its real price, and a made-up move, up or down by sign and arrow
 * as well as colour.
 */
function Positions({ locale, example }: { locale: Locale; example: string }) {
  return (
    <span className={`marquee-stocks ${stockTone.pill}`}>
      <span className={`marquee-tag ${stockTone.tag} ${stockTone.tagText}`}>{example}</span>
      {examplePositions.map((p) => {
        const down = p.change < 0;
        const Arrow = down ? CaretDown : CaretUp;
        const tone = down ? stockTone.down : stockTone.up;
        return (
          <span key={p.ticker} data-trend={down ? 'down' : 'up'} className="marquee-stock">
            <span className={`marquee-logo ${p.logo.chip}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img
                src={p.logo.src}
                alt=""
                width={p.logo.width}
                height={p.logo.height}
                decoding="async"
                loading="lazy"
              />
            </span>
            <span className={`marquee-ticker ${stockTone.name}`}>
              {p.ticker}
              <span className="sr-only"> {p.name}</span>
            </span>
            <span className={`marquee-price ${stockTone.price}`}>{formatRwf(p.price, locale)}</span>
            <span className={`marquee-change ${tone}`}>
              <Sparkline down={down} />
              <Arrow weight="fill" aria-hidden="true" className="marquee-arrow" />
              {formatChange(p.change, locale)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * One band of phrases about Lynk, in the three languages, moving left (spec §19.13, R61): each
 * group opens with an icon and closes with a pattern tile, and the example positions follow
 * "Invest". Screen readers hear the list once: the copies that make the loop are aria-hidden.
 */
export function MarqueeView({
  locale,
  groups,
  copy,
  labels,
}: {
  locale: Locale;
  groups: MarqueeGroup[];
  copy: Pick<MarqueeCopy, 'example'>;
  labels: { pause: string; play: string };
}) {
  const items = groups.flatMap((group, g) => {
    const pattern = <PatternTile pattern={PATTERNS[g % PATTERNS.length]} />;
    const phrases = group.phrases.map((item, i) => {
      const last = i === group.phrases.length - 1;
      return (
        <li
          key={item.text}
          lang={item.lang === locale ? undefined : item.lang}
          className="marquee-item"
        >
          {i === 0 && <GroupIcon group={group.key} />}
          {item.text}
          {!last && <span aria-hidden="true" className="marquee-dot" />}
          {last && group.key !== 'invest' && pattern}
        </li>
      );
    });
    if (group.key !== 'invest') return phrases;
    return [
      ...phrases,
      <li key="positions" className="marquee-item">
        <Positions locale={locale} example={copy.example} />
        {pattern}
      </li>,
    ];
  });

  return (
    <MarqueeRoot labels={labels}>
      <div data-marquee-band="" className={`marquee-band ${marqueeTone.band} ${marqueeTone.text}`}>
        <div className="marquee-track" data-direction="left">
          {Array.from({ length: COPIES }, (_, copyIndex) => (
            <ul
              key={copyIndex}
              role="list"
              aria-hidden={copyIndex > 0 ? 'true' : undefined}
              className="marquee-list"
            >
              {items}
            </ul>
          ))}
        </div>
      </div>
    </MarqueeRoot>
  );
}

/** Reads the `marquee` phrases from all three catalogues: the band mixes the languages. */
export async function Marquee({ locale }: { locale: Locale }) {
  const copy = Object.fromEntries(
    await Promise.all(
      routing.locales.map(async (l) => [l, (await getTranslations({ locale: l })).raw('marquee')]),
    ),
  ) as Record<Locale, MarqueeCopy>;
  return (
    <MarqueeView
      locale={locale}
      groups={marqueeGroups(locale, copy)}
      copy={copy[locale]}
      labels={{ pause: copy[locale].pause, play: copy[locale].play }}
    />
  );
}
