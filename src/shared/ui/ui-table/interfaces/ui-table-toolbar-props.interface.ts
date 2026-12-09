import type { UiTableView } from '../enums/ui-table-view.enum';
import type { UiTableColumn } from './ui-table-column.interface';
import type { UiTableValueFilter } from './ui-table-value-filter.interface';
import type { UiTableViewLabels } from './ui-table-view-labels.interface';

export interface UiTableToolbarProps<T> {
  labels: UiTableViewLabels;
  columns: UiTableColumn<T>[];
  hidden: ReadonlySet<string>;
  onToggleColumn: (id: string) => void;
  showColumnPicker: boolean;
  search: string;
  onSearch: (value: string) => void;
  columnText: Record<string, string>;
  onColumnText: (id: string, value: string) => void;
  values: Record<string, ReadonlySet<string>>;
  onToggleValue: (id: string, value: string) => void;
  valueFilters: UiTableValueFilter[];
  advancedCount: number;
  filtered: boolean;
  onClear: () => void;
  view: UiTableView;
  onViewChange?: (view: UiTableView) => void;
  shown: number;
  total: number;
}
