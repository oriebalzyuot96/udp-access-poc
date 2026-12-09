import type { ReactNode } from 'react';
import type { PageWidth } from '../enums/page-width.enum';

export interface PageProps {
  title: string;
  lead?: string;
  source?: string;
  actions?: ReactNode;
  width?: PageWidth;
  children?: ReactNode;
}
