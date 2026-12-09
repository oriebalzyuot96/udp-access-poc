import type { ReactNode } from 'react';

export interface UaePassFrameProps {
  /** The browser tab title. */
  title: string;
  /** Where "back to ADAFSA" goes. */
  backTo: string;
  children: ReactNode;
}
