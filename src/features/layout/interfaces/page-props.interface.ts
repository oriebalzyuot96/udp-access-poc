import type { ReactNode } from 'react';
import type { PageWidth } from '../enums/page-width.enum';

export interface PageProps {
  title: string;
  lead?: string;
  source?: string;
  actions?: ReactNode;
  /** What the help drawer explains for this page. Every page has help: without this it shows the lead and the source. */
  help?: ReactNode;
  /** Requirement ids shown at the end of the help. */
  helpRefs?: string[];
  width?: PageWidth;
  children?: ReactNode;
}
