import type { CSSProperties } from 'react';

/** The `--i` a [data-m] part waits by in its group: 90ms a step (globals.css, R83). */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;
