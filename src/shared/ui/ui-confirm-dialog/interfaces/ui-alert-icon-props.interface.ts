import type { UiSwalVariant } from '../enums/ui-swal-variant.enum';

export interface UiAlertIconProps {
  variant: UiSwalVariant;
  /** Plays again and again after the first entrance (every few seconds). */
  loop?: boolean;
}
