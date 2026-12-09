export interface UiTableValueFilter {
  columnId: string;
  header: string;
  /** The distinct values the column holds (its tags or statuses). */
  values: string[];
}
