import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { UiHeadingLevel } from '../enums/ui-heading-level.enum';
import type { ReactNode } from 'react';

export interface UiSectionProps {
  title: string;
  icon?: IconName;
  level?: UiHeadingLevel;
  /** Draw the section as a card. */
  card?: boolean;
  actions?: ReactNode;
  lead?: string;
  live?: boolean;
  /** The reader can open and close the section with a button in its heading. */
  collapsible?: boolean;
  /** Starts open (default). Only used with collapsible. */
  defaultOpen?: boolean;
  /** Controlled: the parent decides whether it is open (for "open all" / "close all"). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Names the open/close button for screen readers: "Show" / "Hide" followed by the title. */
  toggleLabel?: (open: boolean) => string;
  children: ReactNode;
}
