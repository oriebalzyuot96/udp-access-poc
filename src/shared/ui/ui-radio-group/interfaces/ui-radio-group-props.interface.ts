import type { UiRadioLayout } from '../enums/ui-radio-layout.enum';
import type { UiRadioOption } from './ui-radio-option.interface';

export interface UiRadioGroupProps<T extends string> {
  /** The group's name for screen readers; shown as a heading when showLabel is set. */
  label: string;
  showLabel?: boolean;
  options: UiRadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layout?: UiRadioLayout;
  disabled?: boolean;
}
