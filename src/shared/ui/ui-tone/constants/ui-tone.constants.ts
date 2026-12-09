import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiTone } from '../enums/ui-tone.enum';

export const TONE_ICON: Record<UiTone, IconName | null> = {
  [UiTone.Neutral]: null,
  [UiTone.Info]: IconName.Info,
  [UiTone.Success]: IconName.CheckCircle,
  [UiTone.Warning]: IconName.Alert,
  [UiTone.Danger]: IconName.XCircle,
};
