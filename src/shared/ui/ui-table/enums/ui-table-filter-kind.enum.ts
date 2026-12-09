/** The control a column gets in the advanced filters. */
export enum UiTableFilterKind {
  /** Free text: "contains". */
  Text = 'text',
  /** A short list of values: a drop-down. */
  Choice = 'choice',
  /** Dates: a from / to range with the calendar picker. */
  Date = 'date',
}
