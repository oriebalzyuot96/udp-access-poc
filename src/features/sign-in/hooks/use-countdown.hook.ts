import { useEffect, useState } from 'react';

/** Counts down once a second while running; calls onEnd at zero. restart() starts again from the full time. */
export function useCountdown(seconds: number, running: boolean, onEnd: () => void): { left: number; restart: () => void } {
  const [left, setLeft] = useState(seconds);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    setLeft(seconds);
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, seconds, round]);

  useEffect(() => {
    if (running && left === 0) onEnd();
  }, [running, left, onEnd]);

  return { left, restart: () => setRound((r) => r + 1) };
}
