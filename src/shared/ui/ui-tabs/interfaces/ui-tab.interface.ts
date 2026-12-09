import type { IconName } from '../../ui-icon/enums/icon-name.enum';

export interface UiTab<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
}
