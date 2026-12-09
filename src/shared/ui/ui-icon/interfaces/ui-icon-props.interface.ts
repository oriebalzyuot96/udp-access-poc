import type { IconName } from '../enums/icon-name.enum';
import type { UiIconSize } from '../enums/ui-icon-size.enum';

export interface UiIconProps {
  name: IconName;
  size?: UiIconSize;
  className?: string;
}
