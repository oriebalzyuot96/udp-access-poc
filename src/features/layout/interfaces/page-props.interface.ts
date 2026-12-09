import type { ReactNode } from 'react';
import type { AidKind } from '../enums/aid-kind.enum';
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
  /** Marks a page that is a simulation or a reviewer aid, not a screen of the system (out-extra "keep-aid"). */
  aid?: AidKind;
  children?: ReactNode;
}
