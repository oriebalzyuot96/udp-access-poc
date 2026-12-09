import type { ReactNode } from 'react';

export interface PageSplitProps {
  /** On phones, show the main (second) column first, e.g. a player above its long list. */
  mainFirstOnPhone?: boolean;
  children: ReactNode;
}
