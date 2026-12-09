import type { ReactNode } from 'react';

export interface UiPageHeaderProps {
  title: string;
  lead?: string;
  /** The SRS section or wireframe the page follows, shown as a small reference. */
  source?: string;
  actions?: ReactNode;
  /** A help button beside the title (it opens its own drawer). */
  help?: ReactNode;
  /** Names the browser tab: "<title> · <documentTitleSuffix>". */
  documentTitleSuffix: string;
}
