import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { UiConfirmTone } from '../enums/ui-confirm-tone.enum';

export interface UiAlertIconProps {
  icon: IconName;
  tone: UiConfirmTone;
}
