import type { ButtonHTMLAttributes } from 'react';
import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { UiButtonSize } from '../enums/ui-button-size.enum';

export interface UiIconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: IconName;
  /** Required: an icon alone has no name. */
  label: string;
  /** Short visible text next to the icon, such as "EN". */
  text?: string;
  size?: UiButtonSize;
}
