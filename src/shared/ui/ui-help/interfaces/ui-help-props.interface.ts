import type { ReactNode } from 'react';

export interface UiHelpProps {
  /** The drawer's heading, e.g. "Where does this come from?". */
  title: string;
  /** The button's accessible name; defaults to the title. */
  label?: string;
  /** Shown under the heading. */
  subtitle?: string;
  /** Requirement ids this help explains, shown as tags at the end. */
  refs?: string[];
  /** Also show the title next to the icon. */
  withText?: boolean;
  children: ReactNode;
}
