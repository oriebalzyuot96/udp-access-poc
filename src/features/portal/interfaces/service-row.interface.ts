import type { ReactNode } from 'react';

/** One sample service in the portal's services table. */
export interface ServiceRow {
  id: string;
  title: string;
  text: string;
  action: ReactNode;
}
