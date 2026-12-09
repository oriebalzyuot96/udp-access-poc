import type { ReactNode } from 'react';

export interface UiTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** The first column names the row for screen readers (rendered as a row header). */
  rowHeader?: boolean;
  /** Always shown. The first column is always primary; the reader can hide the others. */
  primary?: boolean;
  /** What to sort by when it is not the text shown (a date, a number). Without it, the shown text is used. */
  sortValue?: (row: T) => string | number;
  /** The row's date (ISO), for a date column: its filter becomes a from / to range with a calendar. */
  dateValue?: (row: T) => string | null;
  /** Turn sorting off for this column. */
  unsortable?: boolean;
}
