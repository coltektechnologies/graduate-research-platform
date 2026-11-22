import type { CSSProperties } from 'react';

const STAGGER_CAP = 12;

/** Style for the nth child of a `.stagger` list so it animates after the one before it. */
export const staggerStyle = (index: number): CSSProperties =>
  ({ '--stagger-index': Math.min(index, STAGGER_CAP) }) as CSSProperties;
