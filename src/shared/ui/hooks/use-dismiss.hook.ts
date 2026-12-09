import { useEffect, type RefObject } from 'react';

/** Closes a pop-up when the reader clicks or tabs outside `root`, or presses Escape (focus then returns to `back`). */
export function useDismiss(open: boolean, root: RefObject<HTMLElement | null>, close: () => void, back?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event): void => {
      if (root.current && !root.current.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
      back?.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape, true);
    };
  }, [open, root, close, back]);
}
