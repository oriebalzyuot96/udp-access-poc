import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { ReactNode } from 'react';

export interface UiEmptyStateProps {
  icon?: IconName;
  title?: string;
  text: string;
  action?: ReactNode;
}
