/** The kind of value an attribute holds: it decides how a test input is typed. */
export enum PolicyAttributeKind {
  Text = 'text',
  /** A list of values, written comma-separated in a test. */
  List = 'list',
  /** yyyy-mm-dd */
  Date = 'date',
}
