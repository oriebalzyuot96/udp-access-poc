import type { ReactNode } from 'react';
import type { UiTab } from './ui-tab.interface';

export interface UiTabsProps<T extends string> {
  /** Names the tab list for screen readers. */
  label: string;
  tabs: UiTab<T>[];
  value: T;
  onChange: (value: T) => void;
  /** The chosen tab's content. */
  children: ReactNode;
}
