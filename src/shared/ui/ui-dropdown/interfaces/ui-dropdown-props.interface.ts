import type { UiSelectOption } from '../../ui-select/interfaces/ui-select-option.interface';

export interface UiDropdownProps {
  label: string;
  options: UiSelectOption[];
  /** '' selects the empty option. */
  value: string;
  onChange: (value: string) => void;
  /** The first, empty option, such as "All". Without it the first option is chosen. */
  emptyLabel?: string;
  /** Show the label above the control (default); hidden labels still name it for screen readers. */
  showLabel?: boolean;
}
