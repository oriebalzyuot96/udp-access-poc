import type { UiTone } from '../../ui-tone/enums/ui-tone.enum';

export interface UiBadgeProps {
  tone?: UiTone;
  children: string;
  className?: string;
}
