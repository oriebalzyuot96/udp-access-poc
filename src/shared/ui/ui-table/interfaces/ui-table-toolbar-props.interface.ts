import type { UiTableView } from '../enums/ui-table-view.enum';
import type { UiTableColumn } from './ui-table-column.interface';
import type { UiTableDateRange } from './ui-table-date-range.interface';
import type { UiTableFilter } from './ui-table-filter.interface';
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
  choices: Record<string, string>;
  onChoice: (id: string, value: string) => void;
  dates: Record<string, UiTableDateRange>;
  onDate: (id: string, range: UiTableDateRange) => void;
  filters: UiTableFilter[];
  advancedCount: number;
  filtered: boolean;
  onClear: () => void;
  view: UiTableView;
  onViewChange?: (view: UiTableView) => void;
  shown: number;
  total: number;
  onExport?: () => void;
}
