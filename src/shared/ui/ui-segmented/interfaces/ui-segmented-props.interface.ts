import type { UiSegmentedOption } from './ui-segmented-option.interface';

export interface UiSegmentedProps<T extends string> {
  label: string;
  options: UiSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}
