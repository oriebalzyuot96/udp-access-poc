import type { UiButtonVariant } from '../enums/ui-button-variant.enum';
import type { UiButtonSize } from '../enums/ui-button-size.enum';
import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { ReactNode } from 'react';

export interface UiButtonBase {
  variant?: UiButtonVariant;
  size?: UiButtonSize;
  icon?: IconName;
  /** Icon after the text (in reading order). */
  iconEnd?: IconName;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}
