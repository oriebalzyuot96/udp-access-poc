import type { UiTableView } from '../enums/ui-table-view.enum';
import type { UiTableColumn } from './ui-table-column.interface';
import type { UiTableViewLabels } from './ui-table-view-labels.interface';

export interface UiTableProps<T> {
  caption: string;
  columns: UiTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** With these three, the reader can switch between the table and cards. */
  view?: UiTableView;
  onViewChange?: (view: UiTableView) => void;
  viewLabels?: UiTableViewLabels;
  /** When set, the toolbar offers Export: the rows shown now go to <exportName>.csv. */
  exportName?: string;
  /** Called with the number of rows before the file is written; false stops the export (size limits, FR-DP-07). */
  exportGuard?: (rows: number) => boolean;
}
