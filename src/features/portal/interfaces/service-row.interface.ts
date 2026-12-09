import type { ReactNode } from 'react';

/** One sample service in the portal's services table. */
export interface ServiceRow {
  id: string;
  title: string;
  /** Where the sample comes from, for the help drawer. */
  why: string;
  text: string;
  refs: string[];
  action: ReactNode;
}
