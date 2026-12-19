import type { Locale } from '@/i18n/routing';
import { FlagRW } from './FlagRW';

/**
 * Round flags for the footer's languages (R63), drawn for this site like FlagRW (national flags
 * are public domain). No ids, so any number can share a page: the circle is a CSS clip, and a
 * hairline edge keeps light colours from bleeding into a light background.
 */
function Round({
  code,
  size,
  children,
}: {
  code: string;
  size: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      data-flag={code}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
      style={{ clipPath: 'circle(50%)' }}
    >
      {children}
      <circle
        cx="32"
        cy="32"
        r="31.5"
        fill="none"
        stroke="#000"
        strokeOpacity="0.14"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** The Union flag, centred: the saltires run corner to corner, as round flag sets draw them. */
export function FlagGB({ size = 20 }: { size?: number }) {
  return (
    <Round code="gb" size={size}>
      <rect width="64" height="64" fill="#012169" />
      <path d="M0 0L64 64M64 0L0 64" stroke="#fff" strokeWidth="12" />
      <path d="M0 0L64 64M64 0L0 64" stroke="#C8102E" strokeWidth="4" />
      <path d="M32 0V64M0 32H64" stroke="#fff" strokeWidth="20" />
      <path d="M32 0V64M0 32H64" stroke="#C8102E" strokeWidth="12" />
    </Round>
  );
}

/** The French tricolour: the bands overlap the white so no seam shows. */
export function FlagFR({ size = 20 }: { size?: number }) {
  return (
    <Round code="fr" size={size}>
      <rect width="64" height="64" fill="#fff" />
      <rect width="22" height="64" fill="#0055A4" />
      <rect x="42" width="22" height="64" fill="#EF4135" />
    </Round>
  );
}

/** The flag shown beside each language: English with the UK's, as across East Africa. */
export function LanguageFlag({ locale, size = 20 }: { locale: Locale; size?: number }) {
  if (locale === 'rw') return <FlagRW size={size} />;
  if (locale === 'fr') return <FlagFR size={size} />;
  return <FlagGB size={size} />;
}
