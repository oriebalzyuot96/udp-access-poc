import type { UiTableFilterKind } from '../enums/ui-table-filter-kind.enum';

export interface UiTableFilter {
  columnId: string;
  header: string;
  kind: UiTableFilterKind;
  /** For a choice: the distinct values the column holds. */
  values: string[];
}
