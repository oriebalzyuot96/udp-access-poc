import type { UiSelectOption } from './ui-select-option.interface';

export interface UiSelectProps {
  label: string;
  options: UiSelectOption[];
  value: string;
  onChange: (value: string) => void;
}
