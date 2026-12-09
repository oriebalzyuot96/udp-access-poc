export interface UiTableViewLabels {
  /** Names the table / cards switch for screen readers. */
  group: string;
  table: string;
  cards: string;
  /** The column picker: its button and the note under it. */
  columns: string;
  columnsHint: string;
  /** Sorting: the cards' "Sort by" label and the two directions. */
  sortBy: string;
  ascending: string;
  descending: string;
  /** Search and filters. */
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  advanced: string;
  byColumn: string;
  /** The empty choice of a drop-down filter. */
  all: string;
  /** The ends of a date range. */
  from: string;
  to: string;
  clearFilters: string;
  /** "Showing {shown} of {total}". */
  results: string;
  noResults: string;
}
