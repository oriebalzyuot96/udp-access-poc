import { useCallback, useEffect, useState } from 'react';
import { STEP_INTERVAL_MS } from '../constants/scenario.constants';
import type { StepPlayer } from '../interfaces/step-player.interface';

/** Steps through a flow by hand or on a timer. A new `resetKey` (another variant) starts again. */
export function useStepPlayer(count: number, resetKey: string): StepPlayer {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [key, setKey] = useState(resetKey);
  const last = Math.max(0, count - 1);

  if (key !== resetKey) {
    setKey(resetKey);
    setIndex(0);
    setPlaying(false);
  }

  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setIndex((i) => Math.min(i + 1, last)), STEP_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, last]);

  const goTo = useCallback((i: number) => setIndex(Math.min(Math.max(i, 0), last)), [last]);

  return {
    index,
    playing,
    done: index >= last,
    play: () => {
      if (index >= last) setIndex(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    next: () => goTo(index + 1),
    back: () => goTo(index - 1),
    reset: () => {
      setPlaying(false);
      setIndex(0);
    },
    goTo,
  };
}
