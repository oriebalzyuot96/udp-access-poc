import type { ReactNode } from 'react';
import type { IconName } from '../../ui-icon/enums/icon-name.enum';

export interface UiRow {
  id: string;
  title: ReactNode;
  /** Makes the title a link. */
  to?: string;
  meta?: ReactNode;
  icon?: IconName;
  /** Badges or tags at the end of the row. */
  end?: ReactNode;
  /** Something before the text, such as a badge. */
  start?: ReactNode;
}
