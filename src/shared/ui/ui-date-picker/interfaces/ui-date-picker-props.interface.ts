import type { UiDatePickerLabels } from './ui-date-picker-labels.interface';

export interface UiDatePickerProps {
  label: string;
  /** yyyy-mm-dd, or '' for no date. */
  value: string;
  onChange: (value: string) => void;
  labels: UiDatePickerLabels;
  /** BCP 47 language for month and day names, e.g. 'ar' or 'en'. Digits stay Latin. */
  locale: string;
  min?: string;
  max?: string;
  showLabel?: boolean;
}
