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
  /** The grey bar of the SRS wireframes: where the page sits ("Access Management › People › Omar"). */
  breadcrumb?: ReactNode;
  /** The other end of the bar: who is signed in and in what role ("Fatima Al Ketbi, domain administrator"). */
  who?: string;
}
