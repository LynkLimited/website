import { describe, expect, it } from 'vitest';
import { heroRoute, routePath } from '@/lib/hero-route';

describe('routePath (R100): square turns with round corners, like the hub lines', () => {
  it('desktop: right from the pill, up the gap between the columns, right to Lynk', () => {
    expect(routePath({ x: 265, y: 761 }, 710, { x: 986, y: 454 })).toBe(
      'M265 761H694Q710 761 710 745V470Q710 454 726 454H986',
    );
  });

  it('phone: right from the pill, down the margin, left into the gap to Lynk', () => {
    expect(routePath({ x: 229, y: 691 }, 380, { x: 195, y: 944 })).toBe(
      'M229 691H364Q380 691 380 707V928Q380 944 364 944H195',
    );
  });

  it('shrinks the corners when the climb is short, and goes straight when there is none', () => {
    expect(routePath({ x: 0, y: 100 }, 50, { x: 200, y: 90 })).toBe(
      'M0 100H45Q50 100 50 95V95Q50 90 55 90H200',
    );
    expect(routePath({ x: 0, y: 100 }, 50, { x: 200, y: 100 })).toBe('M0 100H200');
  });
});

describe('heroRoute: where the route goes, from what is on the page', () => {
  const hub = { x: 986, y: 454 };

  it('photos beside the form: the lane is halfway between the form and the photos', () => {
    const r = heroRoute({
      pill: { left: 165, top: 743, right: 255, bottom: 779 },
      form: { left: 48, top: 509, right: 675, bottom: 779 },
      photos: { left: 746, top: 134, right: 1226, bottom: 734 },
      hub,
      viewportWidth: 1280,
    });
    expect(r.start).toEqual({ x: 265, y: 761 });
    expect(r.lane).toBe(710.5);
    expect(r.end).toEqual(hub);
  });

  it('photos under the form: the lane runs in the margin right of the photos', () => {
    const r = heroRoute({
      pill: { left: 129, top: 673, right: 219, bottom: 709 },
      form: { left: 20, top: 439, right: 370, bottom: 709 },
      photos: { left: 20, top: 757, right: 370, bottom: 1107 },
      hub: { x: 195, y: 944 },
      viewportWidth: 390,
    });
    expect(r.start).toEqual({ x: 229, y: 691 });
    expect(r.lane).toBe(380);
  });

  it('a wide margin keeps the lane close to the photos', () => {
    const r = heroRoute({
      pill: { left: 150, top: 600, right: 240, bottom: 636 },
      form: { left: 32, top: 400, right: 736, bottom: 636 },
      photos: { left: 112, top: 700, right: 656, bottom: 1244 },
      hub: { x: 384, y: 990 },
      viewportWidth: 768,
    });
    expect(r.lane).toBe(668);
  });
});
