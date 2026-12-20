import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { LogoMark } from '@/components/brand/Logo';
import { Section } from '@/components/ui/Section';
import { claims, type ClaimFlags } from '@/content/claims';
import { TwoToneHeading } from '@/components/ui/TwoToneHeading';

/**
 * Lynk in the middle (R95). Daniel: "a graphics like this, where links sits in the middle and then
 * we show all the possible paths that we can link to... linking to more capital, linking to our
 * ticketing partner, linking to RNIT". Money comes in from mobile money and the bank; it goes on
 * to shares and bonds, funds and tickets. The dashed route lines flow the way the money goes, as on
 * the bento's Pay card.
 *
 * Two drawings of one diagram: on a phone the partners sit in a row above Lynk (money in) and a
 * row below (money out); from 1024px, in a column either side. Lines, tiles and the centre all
 * come from one set of coordinates per drawing (a viewBox), and the diagram keeps that viewBox's
 * shape, so a line always meets its tile. Gated on claims.partnerNames (page.tsx).
 *
 * R98. Daniel: "can we have all of them have their logos? Not just MTN and Airtel... rather than
 * writing the link text, let the link logo be very big in the middle". So, with claims.partnerLogos
 * on, each tile is the partner's own logo (its name in the alt text) over what it brings, and the
 * centre is the Lynk mark alone, big. Switched off, the tiles fall back to written names, with
 * only the MTN MoMo and Airtel Money marks beside them (R95). Sources: docs/assets.md.
 */

type Rect = readonly [x: number, y: number, w: number, h: number];
type Role = 'mobileMoney' | 'bank' | 'sharesBonds' | 'funds' | 'tickets';
type Img = { src: string; width: number; height: number };
type Partner = {
  key: string;
  name: string;
  role: Role;
  side: 'in' | 'out';
  /** The small mark beside the written name when partnerLogos is off (R95). */
  mark?: Img;
  /** The partner's own logo (R98); `logoNarrow` is a squarer one for the phone tile. */
  logo: Img;
  logoNarrow?: Img;
  narrow: { tile: Rect; line: string };
  wide: { tile: Rect; line: string };
};

/** The phone drawing, 360 × 720, and the wide one, 1000 × 520. */
const NARROW = { w: 360, h: 720, centre: [110, 290, 140, 140] as Rect };
const WIDE = { w: 1000, h: 520, centre: [400, 160, 200, 200] as Rect };

// Lines run the way the money goes: from a pay-in partner to Lynk, from Lynk to the rest.
const PARTNERS: readonly Partner[] = [
  {
    key: 'mtn',
    name: 'MTN MoMo',
    role: 'mobileMoney',
    side: 'in',
    mark: { src: '/brands/mtn-momo.png', width: 96, height: 96 },
    logo: { src: '/brands/partner-mtn-momo.png', width: 169, height: 169 },
    narrow: { tile: [0, 16, 112, 130], line: 'M56 146V202Q56 218 72 218H134Q150 218 150 234V290' },
    wide: { tile: [10, 20, 190, 100], line: 'M200 70H284Q300 70 300 86V204Q300 220 316 220H400' },
  },
  {
    key: 'airtel',
    name: 'Airtel Money',
    role: 'mobileMoney',
    side: 'in',
    mark: { src: '/brands/airtel-money.png', width: 83, height: 112 },
    logo: { src: '/brands/partner-airtel-money.png', width: 142, height: 192 },
    narrow: { tile: [124, 16, 112, 130], line: 'M180 146V290' },
    wide: { tile: [10, 210, 190, 100], line: 'M200 260H400' },
  },
  {
    key: 'bk',
    name: 'BK',
    role: 'bank',
    side: 'in',
    // Bank of Kigali's full logo is too wide to read on a phone tile; there, its own round mark.
    logo: { src: '/brands/partner-bk.png', width: 604, height: 96 },
    logoNarrow: { src: '/brands/partner-bk-icon.png', width: 192, height: 192 },
    narrow: {
      tile: [248, 16, 112, 130],
      line: 'M304 146V202Q304 218 288 218H226Q210 218 210 234V290',
    },
    wide: {
      tile: [10, 400, 190, 100],
      line: 'M200 450H284Q300 450 300 434V316Q300 300 316 300H400',
    },
  },
  {
    key: 'mocapital',
    name: 'MO Capital',
    role: 'sharesBonds',
    side: 'out',
    logo: { src: '/brands/partner-mo-capital.png', width: 342, height: 160 },
    narrow: { tile: [0, 574, 112, 130], line: 'M150 430V486Q150 502 134 502H72Q56 502 56 518V574' },
    wide: { tile: [800, 20, 190, 100], line: 'M600 220H684Q700 220 700 204V86Q700 70 716 70H800' },
  },
  {
    key: 'rnit',
    name: 'RNIT',
    role: 'funds',
    side: 'out',
    logo: { src: '/brands/partner-rnit.png', width: 283, height: 192 },
    narrow: { tile: [124, 574, 112, 130], line: 'M180 430V574' },
    wide: { tile: [800, 210, 190, 100], line: 'M600 260H800' },
  },
  {
    key: 'ticqet',
    name: 'Ticqet',
    role: 'tickets',
    side: 'out',
    logo: { src: '/brands/partner-ticqet.png', width: 560, height: 112 },
    narrow: {
      tile: [248, 574, 112, 130],
      line: 'M210 430V486Q210 502 226 502H288Q304 502 304 518V574',
    },
    wide: {
      tile: [800, 400, 190, 100],
      line: 'M600 300H684Q700 300 700 316V434Q700 450 716 450H800',
    },
  },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** A box placed in both drawings, as custom properties the classes below read. */
function place(narrow: Rect, wide: Rect): CSSProperties {
  return {
    '--nx': pct(narrow[0], NARROW.w),
    '--ny': pct(narrow[1], NARROW.h),
    '--nw': pct(narrow[2], NARROW.w),
    '--nh': pct(narrow[3], NARROW.h),
    '--wx': pct(wide[0], WIDE.w),
    '--wy': pct(wide[1], WIDE.h),
    '--ww': pct(wide[2], WIDE.w),
    '--wh': pct(wide[3], WIDE.h),
  } as CSSProperties;
}
const PLACED =
  'absolute left-[var(--nx)] top-[var(--ny)] h-[var(--nh)] w-[var(--nw)] lg:left-[var(--wx)] lg:top-[var(--wy)] lg:h-[var(--wh)] lg:w-[var(--ww)]';

/** Both ends of a path, for its dots. */
function ends(d: string) {
  const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const start = [nums[0], nums[1]];
  // Walk the commands to find where the path finishes.
  let [x, y] = start;
  for (const [, cmd, args] of d.matchAll(/([MHVQ])([^MHVQ]*)/g)) {
    const n = args.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    if (cmd === 'M') [x, y] = n;
    else if (cmd === 'H') x = n[0];
    else if (cmd === 'V') y = n[0];
    else if (cmd === 'Q') [x, y] = [n[2], n[3]];
  }
  return [start, [x, y]] as const;
}

function Lines({ layout }: { layout: 'narrow' | 'wide' }) {
  const { w, h } = layout === 'narrow' ? NARROW : WIDE;
  return (
    <svg
      data-hub-lines={layout}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      focusable="false"
      fill="none"
      className={`absolute inset-0 size-full overflow-visible ${layout === 'narrow' ? 'lg:hidden' : 'hidden lg:block'}`}
    >
      {PARTNERS.map((p) => {
        const d = p[layout].line;
        return (
          <g key={p.key}>
            {/* A faint track under the moving dots, so the route reads when they are still. */}
            <path
              d={d}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              className="stroke-green-50/15"
            />
            <path
              data-line={p.key}
              data-flow=""
              d={d}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
              className="stroke-green-400"
            />
            {ends(d).map(([cx, cy]) => (
              <circle key={`${cx},${cy}`} cx={cx} cy={cy} r="3.5" className="fill-green-400" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * A partner's logo, filling its box without stretching (object-contain), so it holds its place
 * before it loads. Its alt is the partner's name.
 */
function Logo({ img, name, className = '' }: { img: Img; name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size logo
    <img
      src={img.src}
      alt={name}
      width={img.width}
      height={img.height}
      decoding="async"
      loading="lazy"
      translate="no"
      className={`absolute inset-0 h-full w-full object-contain ${className}`}
    />
  );
}

export function Hub({ flags = claims }: { flags?: ClaimFlags } = {}) {
  const t = useTranslations('hub');
  const logos = flags.partnerLogos;
  return (
    <Section id="partners" labelledBy="partners-title" tone="dark">
      <TwoToneHeading
        id="partners-title"
        lead={t('heading')}
        rest={t('rest')}
        tone="dark"
        className="section-head"
      />
      <div
        data-hub=""
        className="relative mx-auto aspect-[360/720] w-full max-w-[440px] lg:aspect-[1000/520] lg:max-w-none"
      >
        {/* A faint grid that fades out from the middle, under everything. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(hsl(var(--green-50)/0.06)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--green-50)/0.06)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(closest-side,black,transparent)]"
        />
        <Lines layout="narrow" />
        <Lines layout="wide" />

        {/* Lynk: a white tile in a soft green ring, glowing. The heading names it. */}
        <div
          data-hub-centre=""
          aria-hidden="true"
          style={place(NARROW.centre, WIDE.centre)}
          className={`${PLACED} isolate rounded-[28px] border border-green-50/15 bg-green-50/[0.07]`}
        >
          <div className="absolute -inset-1/3 -z-10 rounded-full bg-[radial-gradient(closest-side,hsl(var(--green-400)/0.3),transparent)]" />
          {/* R98: the mark alone, big; the heading says "Lynk". */}
          <div className="absolute inset-[12%] grid place-items-center rounded-2xl bg-white shadow-[0_8px_24px_hsl(var(--green-950)/0.35)]">
            <LogoMark variant="onLight" className="h-[64%] w-auto" />
          </div>
        </div>

        <ul aria-label={t('list')} className="absolute inset-0">
          {PARTNERS.map((p) => (
            <li
              key={p.key}
              data-partner={p.key}
              data-side={p.side}
              style={place(p.narrow.tile, p.wide.tile)}
              className={PLACED}
            >
              {logos ? (
                <div
                  data-tile=""
                  className="flex h-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-white px-2.5 py-2.5 text-center shadow-[0_2px_8px_hsl(var(--green-950)/0.3)] lg:gap-2.5 lg:px-5"
                >
                  <span className="relative max-h-12 min-h-0 w-full flex-1 lg:max-h-14">
                    {p.logoNarrow ? (
                      <>
                        <Logo img={p.logoNarrow} name={p.name} className="lg:hidden" />
                        <Logo img={p.logo} name={p.name} className="hidden lg:block" />
                      </>
                    ) : (
                      <Logo img={p.logo} name={p.name} />
                    )}
                  </span>
                  <span
                    data-partner-role=""
                    className="text-[12px] leading-snug text-muted lg:text-[13px]"
                  >
                    {t(`roles.${p.role}`)}
                  </span>
                </div>
              ) : (
                <div
                  data-tile=""
                  className="flex h-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl bg-white px-2 py-2.5 text-center shadow-[0_2px_8px_hsl(var(--green-950)/0.3)] lg:items-start lg:gap-1.5 lg:px-5 lg:text-left"
                >
                  <span className="flex flex-col items-center gap-1.5 lg:flex-row lg:gap-2.5">
                    {p.mark && (
                      // eslint-disable-next-line @next/next/no-img-element -- static export, fixed-size mark
                      <img
                        src={p.mark.src}
                        alt=""
                        width={p.mark.width}
                        height={p.mark.height}
                        decoding="async"
                        loading="lazy"
                        className="h-6 w-auto lg:h-7"
                      />
                    )}
                    <span
                      data-partner-name=""
                      translate="no"
                      className="text-[15px] leading-tight font-semibold text-ink lg:text-base"
                    >
                      {p.name}
                    </span>
                  </span>
                  <span
                    data-partner-role=""
                    className="text-[12px] leading-snug text-muted lg:text-[13px]"
                  >
                    {t(`roles.${p.role}`)}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
