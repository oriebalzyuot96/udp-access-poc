/** Every visible text of a UiTreeSelect, from the caller's dictionary. */
export interface UiTreeSelectLabels {
  search: string;
  clearSearch: string;
  expandAll: string;
  collapseAll: string;
  selectAll: string;
  clear: string;
  noMatch: string;
  /** "{count} of {total} selected". */
  selected: (count: number, total: number) => string;
  expand: string;
  collapse: string;
}
