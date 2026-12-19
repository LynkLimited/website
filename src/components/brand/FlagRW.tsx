/**
 * Round Rwanda flag, drawn for this site (a national flag is public domain): sky blue over the
 * top half, then yellow and green bands, and the golden 24-ray sun in the upper fly. In a circle
 * the sun moves inward from the flag's own position so it stays whole.
 *
 * Built for 18–24 px: shapes overlap instead of meeting edge to edge (no hairline seams), the sun
 * is slightly larger than on the flag, and there are no ids, so any number can share a page.
 */
const SKY = '#00A1DE';
const YELLOW = '#FAD201';
const GREEN = '#20603D';
const GOLD = '#E5BE01';

// Sun, in the 64-unit viewBox: ray tips on R, notches on r, a sky-blue ring around the disc.
const SUN = { x: 43, y: 18, R: 10.5, r: 6.4, disc: 5.2 };
const RAYS = Array.from({ length: 48 }, (_, i) => {
  const angle = ((-90 + i * 7.5) * Math.PI) / 180;
  const radius = i % 2 === 0 ? SUN.R : SUN.r;
  const x = SUN.x + radius * Math.cos(angle);
  const y = SUN.y + radius * Math.sin(angle);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}).join(' ');

export function FlagRW({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      data-flag="rw"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {/* Green disc, yellow above y=48, sky blue above y=32: each band overlaps the next. */}
      <circle cx="32" cy="32" r="32" fill={GREEN} />
      <path d="M4.287 48A32 32 0 1 1 59.713 48z" fill={YELLOW} />
      <path d="M0 32a32 32 0 0 1 64 0z" fill={SKY} />
      <polygon points={RAYS} fill={GOLD} />
      <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill={SKY} />
      <circle cx={SUN.x} cy={SUN.y} r={SUN.disc} fill={GOLD} />
      {/* A hairline edge so the light bands don't bleed into white backgrounds. */}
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
