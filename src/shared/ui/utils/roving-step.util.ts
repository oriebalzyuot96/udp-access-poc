import type { KeyboardEvent } from 'react';

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * The index an arrow, Home or End key moves to in a row of `count` items (radio groups, tabs),
 * or null for any other key. Left and right swap in Arabic so the arrow follows what the eye sees.
 */
export function rovingStep(event: KeyboardEvent, index: number, count: number): number | null {
  if (count === 0) return null;
  if (event.key === 'Home') return 0;
  if (event.key === 'End') return count - 1;
  let step = STEPS[event.key];
  if (step === undefined) return null;
  if (document.documentElement.dir === 'rtl' && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) step = -step;
  return (Math.max(index, 0) + step + count) % count;
}
