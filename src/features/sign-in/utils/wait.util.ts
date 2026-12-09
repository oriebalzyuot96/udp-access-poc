/** Resolves after ms, or at once when the person asked for less motion. */
export function wait(ms: number, reduced: boolean): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, reduced ? Math.min(ms, 120) : ms));
}
