/**
 * The hero's route (R100): from the MTN MoMo and Airtel Money pill to Lynk, where the three photos
 * meet. Square turns with round corners, like the site's other routes. It is measured from the
 * page, so it lands right in every language and at every width; HeroRoute.tsx draws it.
 */

export type Pt = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };

/** Space between the pill and where the route starts. */
const PORT_GAP = 10;
/** On a phone, how far right of the photos the route may run, at most. */
const MARGIN_LANE = 12;

const n = (v: number) => Math.round(v * 10) / 10;

/**
 * Across from `start` to the lane, along the lane to `end`'s height, then across to `end`.
 * Each turn is rounded, its radius shrunk to fit a short climb; no climb, no turns.
 */
export function routePath(start: Pt, lane: number, end: Pt, radius = 16): string {
  const dy = end.y - start.y;
  if (Math.abs(dy) < 0.5) return `M${n(start.x)} ${n(start.y)}H${n(end.x)}`;
  const r = Math.min(radius, Math.abs(lane - start.x), Math.abs(dy) / 2, Math.abs(end.x - lane));
  const sx = Math.sign(lane - start.x) || 1;
  const sy = Math.sign(dy);
  const ex = Math.sign(end.x - lane) || 1;
  return (
    `M${n(start.x)} ${n(start.y)}` +
    `H${n(lane - sx * r)}Q${n(lane)} ${n(start.y)} ${n(lane)} ${n(start.y + sy * r)}` +
    `V${n(end.y - sy * r)}Q${n(lane)} ${n(end.y)} ${n(lane + ex * r)} ${n(end.y)}` +
    `H${n(end.x)}`
  );
}

/**
 * Where the route runs. Photos beside the form (from 1024px): the lane is halfway across the gap
 * between the two columns. Photos under the form: the lane is in the margin right of the photos,
 * so the route never crosses one.
 */
export function heroRoute({
  pill,
  form,
  photos,
  hub,
  viewportWidth,
}: {
  pill: Box;
  form: Box;
  photos: Box;
  hub: Pt;
  viewportWidth: number;
}): { start: Pt; lane: number; end: Pt; d: string } {
  const start = { x: pill.right + PORT_GAP, y: (pill.top + pill.bottom) / 2 };
  const beside = photos.left >= form.right;
  const lane = beside
    ? (form.right + photos.left) / 2
    : photos.right + Math.min(MARGIN_LANE, (viewportWidth - photos.right) / 2);
  return { start, lane, end: hub, d: routePath(start, lane, hub) };
}
