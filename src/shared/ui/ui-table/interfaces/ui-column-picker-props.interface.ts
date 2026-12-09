import type { UiTableColumn } from './ui-table-column.interface';

export interface UiColumnPickerProps<T> {
  label: string;
  hint: string;
  columns: UiTableColumn<T>[];
  hidden: ReadonlySet<string>;
  onToggle: (id: string) => void;
}
