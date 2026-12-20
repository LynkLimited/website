'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { heroRoute, type Box, type Pt } from '@/lib/hero-route';

/**
 * One payment's route (R100). Daniel: "that particular SVG path that when you refresh, it draws
 * itself... it doesn't make sense the way it is right now... make this entire flow a bit visible,
 * a bit known, a bit popped". The hero's own sentence, drawn: pay from MTN MoMo or Airtel Money,
 * Lynk in the middle, then your ikimina, your shares and bonds, your concerts.
 *
 * - On load, the route draws itself from the pill to Lynk behind a spark; Lynk pings and the three
 *   photos light in turn.
 * - Then money keeps arriving: every few seconds a spark runs the route and one photo lights.
 * - Still while the visitor types their number, while the hero is off screen or the tab hidden.
 * - Reduced motion: drawn and still. No script: no route; Lynk sits between the photos anyway.
 *
 * The route is measured from the page (src/lib/hero-route.ts), so it lands right in every
 * language and at every width. It runs in the gaps, never over a photo, the form or the words.
 * Motion: the Web Animations API here, the dots' flow in CSS (path[data-flow], globals.css).
 */

const DRAW_DELAY = 600; // after the photos have faded up (globals.css: 0.16s + 0.4s)
const DRAW = 1400;
const RUN = 1500;
const FIRST_RUN = 3400; // after the intro's last photo has lit
const PERIOD = 5200;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const SPARK = 28; // the spark's length, in px

type Phase = 'idle' | 'drawing' | 'drawn';

/** Whether the visitor asks for reduced motion; false on the server, where nothing is drawn. */
const REDUCE = '(prefers-reduced-motion: reduce)';
function useReducedMotion() {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(REDUCE);
      query.addEventListener('change', change);
      return () => query.removeEventListener('change', change);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

export function HeroRoute() {
  const svgRef = useRef<SVGSVGElement>(null);
  const revealRef = useRef<SVGPathElement>(null);
  const sparkRef = useRef<SVGPathElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const measureRef = useRef<() => void>(() => {});
  const [route, setRoute] = useState<{ d: string; start: Pt } | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [paused, setPaused] = useState(false);
  const still = useReducedMotion();
  const drawn = still || phase === 'drawn';

  // Measure the route from the page, and again whenever the hero changes size or settles.
  useEffect(() => {
    const svg = svgRef.current!;
    const hero = svg.closest('section')!;
    const q = (s: string) => hero.querySelector<HTMLElement>(s);
    const pill = q('[data-route-start]');
    const form = q('[data-intro="1"]');
    const photos = q('[data-hero-photo]');
    const hub = q('[data-hero-hub]');
    if (!pill || !form || !photos || !hub) return;
    const measure = () => {
      const o = svg.getBoundingClientRect();
      const box = (el: Element): Box => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - o.left,
          top: r.top - o.top,
          right: r.right - o.left,
          bottom: r.bottom - o.top,
        };
      };
      const h = box(hub);
      const r = heroRoute({
        pill: box(pill),
        form: box(form),
        photos: box(photos),
        hub: { x: (h.left + h.right) / 2, y: (h.top + h.bottom) / 2 },
        viewportWidth: document.documentElement.clientWidth - o.left,
      });
      setRoute((prev) => (prev?.d === r.d ? prev : { d: r.d, start: r.start }));
    };
    measureRef.current = measure;
    measure();
    const resize = new ResizeObserver(measure);
    for (const el of [hero, form, photos]) resize.observe(el);
    void document.fonts?.ready.then(measure);
    return () => resize.disconnect();
  }, []);

  // The motion: once, when the route first exists.
  const ready = route !== null;
  useEffect(() => {
    if (!ready || still) return;
    const svg = svgRef.current!;
    const hero = svg.closest('section')!;
    const hub = hero.querySelector<HTMLElement>('[data-hero-hub]')!;
    const tiles = [...hero.querySelectorAll<HTMLElement>('[data-moment]')];
    const form = hero.querySelector<HTMLElement>('[data-intro="1"]')!;

    let stopped = false;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (!stopped) fn();
      }, ms);
      timers.add(id);
    };

    // Still while typing, off screen or hidden.
    const why = { typing: false, away: false };
    const hold = () => why.typing || why.away || document.hidden;
    const sync = () => setPaused(hold());
    const onIn = () => {
      why.typing = true;
      sync();
    };
    const onOut = (e: FocusEvent) => {
      why.typing = form.contains(e.relatedTarget as Node | null);
      sync();
    };
    form.addEventListener('focusin', onIn);
    form.addEventListener('focusout', onOut);
    document.addEventListener('visibilitychange', sync);
    const seen = new IntersectionObserver(([entry]) => {
      why.away = !entry.isIntersecting;
      sync();
    });
    seen.observe(hero);

    // Restarting a CSS animation: take the flag off, let the browser see it, put it back.
    const flag = (el: Element, attr: string) => {
      el.removeAttribute(attr);
      void (el as HTMLElement).offsetWidth;
      el.setAttribute(attr, '');
    };
    // A flag comes off when its animation ends, so the next one starts clean.
    const onEnd = (e: AnimationEvent) => {
      const el = e.target as Element;
      if (e.animationName === 'hub-ping') el.removeAttribute('data-ping');
      if (e.animationName === 'moment-lit') el.removeAttribute('data-lit');
    };
    hero.addEventListener('animationend', onEnd);

    const spark = (duration: number) => {
      const path = sparkRef.current!;
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${SPARK} ${length + SPARK}`;
      ringRef.current!.animate(
        [
          { transform: 'scale(1)', opacity: 0.9 },
          { transform: 'scale(3.4)', opacity: 0 },
        ],
        { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
      return path.animate(
        [
          { strokeDashoffset: SPARK + 4, opacity: 1 },
          { strokeDashoffset: -length, opacity: 1 },
        ],
        { duration, easing: EASE },
      ).finished;
    };
    const arrive = (which: number[]) => {
      flag(hub, 'data-ping');
      which.forEach((i, k) => later(() => flag(tiles[i], 'data-lit'), 120 + k * 160));
    };

    let next = 0;
    const run = () => {
      if (hold()) return later(run, 1000);
      spark(RUN)
        .then(() => {
          if (stopped) return;
          arrive([next]);
          next = (next + 1) % tiles.length;
          later(run, PERIOD - RUN);
        })
        .catch(() => {});
    };

    later(() => {
      measureRef.current();
      setPhase('drawing');
      const reveal = revealRef.current!;
      const draw = reveal.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: DRAW,
        easing: EASE,
        fill: 'forwards',
      });
      void spark(DRAW).catch(() => {});
      draw.finished
        .then(() => {
          reveal.setAttribute('stroke-dashoffset', '0');
          draw.cancel();
          setPhase('drawn');
          arrive(tiles.map((_, i) => i));
          later(run, FIRST_RUN);
        })
        .catch(() => {});
    }, DRAW_DELAY);

    return () => {
      stopped = true;
      for (const id of timers) window.clearTimeout(id);
      form.removeEventListener('focusin', onIn);
      form.removeEventListener('focusout', onOut);
      document.removeEventListener('visibilitychange', sync);
      hero.removeEventListener('animationend', onEnd);
      seen.disconnect();
    };
  }, [ready, still]);

  return (
    <svg
      ref={svgRef}
      data-hero-route=""
      data-drawn={drawn ? '' : undefined}
      data-paused={paused ? '' : undefined}
      aria-hidden="true"
      focusable="false"
      fill="none"
      className="hero-route pointer-events-none absolute inset-0 z-[1] size-full overflow-visible"
    >
      {route && (
        <>
          <defs>
            {/* Draws the route: a mask whose one long dash grows along it. */}
            <mask
              id="hero-route-reveal"
              maskUnits="userSpaceOnUse"
              x="-4000"
              y="-4000"
              width="8000"
              height="8000"
            >
              <path
                ref={revealRef}
                data-route-reveal=""
                d={route.d}
                pathLength={1}
                stroke="white"
                strokeWidth="12"
                strokeDasharray="1 1"
                strokeDashoffset={drawn ? 0 : 1}
              />
            </mask>
          </defs>
          <g mask="url(#hero-route-reveal)">
            {/* A faint track under the moving dots, as on the Pay card's route. */}
            <path d={route.d} strokeWidth="1" className="stroke-green-50/15" />
            <path
              data-route-track=""
              data-flow=""
              d={route.d}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="2 4"
              className="stroke-green-400"
            />
          </g>
          <path
            ref={sparkRef}
            data-route-packet=""
            d={route.d}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0"
            className="hero-route-spark stroke-green-200"
          />
          <circle
            ref={ringRef}
            cx={route.start.x}
            cy={route.start.y}
            r="3.5"
            strokeWidth="1.5"
            opacity="0"
            className="hero-route-ring stroke-green-300"
          />
          <circle
            data-route-port=""
            cx={route.start.x}
            cy={route.start.y}
            r="3.5"
            opacity={still || phase !== 'idle' ? 1 : 0}
            className="fill-green-400"
          />
        </>
      )}
    </svg>
  );
}
