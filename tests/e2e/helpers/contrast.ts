import type { Locator } from '@playwright/test';

export type TextContrast = { text: string; ratio: number; fg: string; bg: string };

/**
 * The WCAG contrast of every visible piece of text under `root`, as painted: each colour is
 * resolved through a canvas (so `color-mix`, `oklab` and alpha all count) and blended over the
 * first opaque background behind it. Screen-reader-only text and anything inside `skip` (pure
 * decoration, such as a logo) are left out.
 */
export function textContrasts(root: Locator, skip = '[data-giant-wordmark]') {
  return root.evaluate((el, skipSelector) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const rgba = (colour: string): [number, number, number, number] => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#010203';
      ctx.fillStyle = colour;
      if (ctx.fillStyle === '#010203' && colour.replace(/\s/g, '') !== 'rgb(1,2,3)') {
        throw new Error(`Canvas could not parse ${colour}`);
      }
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top: number[], below: number[]) =>
      [0, 1, 2].map((i) => top[i] * top[3] + below[i] * (1 - top[3])).concat(1);
    const background = (node: Element): number[] => {
      const layers: number[][] = [];
      for (let n: Element | null = node; n; n = n.parentElement) {
        const c = rgba(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      let result = [255, 255, 255, 1];
      for (const layer of layers.reverse()) result = over(layer, result);
      return result;
    };
    const luminance = (c: number[]) => {
      const [r, g, b] = c.slice(0, 3).map((v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const hidden = (node: Element) => {
      const s = getComputedStyle(node);
      const r = node.getBoundingClientRect();
      return (
        s.visibility === 'hidden' ||
        s.display === 'none' ||
        r.width <= 1 ||
        r.height <= 1 ||
        s.clip === 'rect(0px, 0px, 0px, 0px)' ||
        s.clipPath === 'inset(50%)'
      );
    };
    const results: { text: string; ratio: number; fg: string; bg: string }[] = [];
    for (const node of [el, ...Array.from(el.querySelectorAll('*'))]) {
      if (skipSelector && node.closest(skipSelector)) continue;
      const own = Array.from(node.childNodes)
        .filter((c) => c.nodeType === Node.TEXT_NODE)
        .map((c) => c.textContent ?? '')
        .join('')
        .trim();
      if (!own || hidden(node)) continue;
      const bg = background(node);
      const fg = over(rgba(getComputedStyle(node).color), bg);
      const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
      results.push({
        text: own.slice(0, 40),
        ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100,
        fg: `rgb(${fg.slice(0, 3).map(Math.round).join(', ')})`,
        bg: `rgb(${bg.slice(0, 3).map(Math.round).join(', ')})`,
      });
    }
    return results;
  }, skip);
}
