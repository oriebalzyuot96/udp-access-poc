/** What the nightly reconciliation found when it compared UDP with Saviynt. */
export enum SaviyntFindingKind {
  /** UDP holds an assignment Saviynt does not: it is suspended (AS-ASG-03). */
  NotInSaviynt = 'not-in-saviynt',
  /** Saviynt holds an assignment UDP did not have yet: it is added. */
  Added = 'added',
  /** Saviynt changed the end date: UDP follows it. */
  EndDateChanged = 'end-date-changed',
}
