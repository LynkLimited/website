import { withBase } from '@/lib/base-path';
import {
  CaretDown,
  CaretUp,
  ChartLineUp,
  MapPin,
  PiggyBank,
  Sparkle,
  Ticket,
  UsersThree,
} from '@phosphor-icons/react/ssr';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { formatChange, formatDayMonth, formatRwf } from '@/lib/format';
import {
  marqueeGroups,
  positions,
  pricesDate,
  marqueeTone,
  stockTone,
  type GroupKey,
  type MarqueeCopy,
  type MarqueeGroup,
  type Trend,
} from './marquee-bands';
import { MarqueeRoot } from './MarqueeRoot';

/** Copies of the list: the list, then two hidden copies, so the loop never shows a gap (globals.css). */
const COPIES = 3;

/** Each group opens with its icon, sun on a green-950 disc. */
const icons: Record<GroupKey, typeof PiggyBank> = {
  save: PiggyBank,
  invest: ChartLineUp,
  tickets: Ticket,
  builtIn: MapPin,
  ikimina: UsersThree,
  comingSoon: Sparkle,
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

/** The line each way a price can go: rising, falling, or level. */
const SPARK: Record<Trend, string> = {
  up: '1,10 5,8 9,9 13,5 17,6 23,2',
  down: '1,3 5,5 9,4 13,8 17,7 23,10',
  flat: '1,6 5,5.5 9,6.5 13,6 17,5.5 23,6',
};

/**
 * Each trend's arrow and colour. A level price has no arrow: a dash beside "0.0%" reads as a minus
 * sign, a fall that did not happen. Its level line and unsigned "0.0%" say it.
 */
const TREND = {
  up: { Arrow: CaretUp, tone: stockTone.up },
  down: { Arrow: CaretDown, tone: stockTone.down },
  flat: { Arrow: null, tone: stockTone.flat },
} as const;

/** A small line of the move, drawn in the move's colour: a sign of it, not a chart. */
function Sparkline({ trend }: { trend: Trend }) {
  return (
    <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false" className="marquee-spark">
      <polyline
        points={SPARK[trend]}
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
 * The RSE positions (R107), under a tag that says where and when they are from ("RSE close,
 * 18 December"): each company's logo, its ticker (its full name for screen readers), its closing
 * price, and its move since the previous close, up, down or flat by sign and arrow as well as
 * colour.
 */
function Positions({ locale, tag }: { locale: Locale; tag: string }) {
  const day = formatDayMonth(pricesDate, locale);
  return (
    <span className={`marquee-stocks ${stockTone.pill}`}>
      <span className={`marquee-tag ${stockTone.tag} ${stockTone.tagText}`}>
        {tag.replace('{date}', day)}
      </span>
      {positions.map((p) => {
        const { Arrow, tone } = TREND[p.trend];
        return (
          <span key={p.ticker} data-trend={p.trend} className="marquee-stock">
            <span className={`marquee-logo ${p.logo.chip}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark */}
              <img
                src={withBase(p.logo.src)}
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
              <Sparkline trend={p.trend} />
              {Arrow && <Arrow weight="fill" aria-hidden="true" className="marquee-arrow" />}
              {formatChange(p.change, locale)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * One band of phrases about Lynk, in the page's language, moving left (spec §19.13, R61, R80):
 * each phrase opens with its icon and closes with a pattern tile, and the RSE positions follow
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
  copy: Pick<MarqueeCopy, 'prices'>;
  labels: { pause: string; play: string };
}) {
  const items = groups.flatMap((group, g) => {
    const pattern = <PatternTile pattern={PATTERNS[g % PATTERNS.length]} />;
    const phrase = (
      <li key={group.key} className="marquee-item">
        <GroupIcon group={group.key} />
        {group.text}
        {group.key !== 'invest' && pattern}
      </li>
    );
    if (group.key !== 'invest') return [phrase];
    return [
      phrase,
      <li key="positions" className="marquee-item">
        <Positions locale={locale} tag={copy.prices} />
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

/** Reads the `marquee` phrases from the page's own catalogue only (R80). */
export async function Marquee({ locale }: { locale: Locale }) {
  const copy = (await getTranslations({ locale })).raw('marquee') as MarqueeCopy;
  return (
    <MarqueeView
      locale={locale}
      groups={marqueeGroups(copy)}
      copy={copy}
      labels={{ pause: copy.pause, play: copy.play }}
    />
  );
}
