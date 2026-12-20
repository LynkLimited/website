import { Fragment, type ReactNode } from 'react';

/**
 * Turns {token}s in a sentence into the nodes given for them (links, mostly), so translators
 * keep the whole sentence. An unknown token fails the build rather than reach the page as braces.
 */
export function fill(text: string, nodes: Record<string, ReactNode>): ReactNode[] {
  return text.split(/\{(\w+)\}/g).map((part, i) => {
    if (i % 2 === 0) return part;
    if (!(part in nodes)) throw new Error(`Unknown token {${part}} in "${text}"`);
    return <Fragment key={i}>{nodes[part]}</Fragment>;
  });
}
