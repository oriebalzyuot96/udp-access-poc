import type { UiTone } from '../../ui-tone/enums/ui-tone.enum';
import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { ReactNode } from 'react';

export interface UiInlineAlertProps {
  tone?: UiTone;
  /** Overrides the tone's icon, e.g. a lock for "you cannot do this". */
  icon?: IconName;
  /** Errors are announced as soon as they appear. */
  live?: boolean;
  id?: string;
  children: ReactNode;
}
