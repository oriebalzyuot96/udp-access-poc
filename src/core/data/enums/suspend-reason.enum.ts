/** Why an assignment was suspended (SRS-SS-AUTHZ AS-ASG-03, FRS-UDP-UM UC-06). */
export enum SuspendReason {
  /** Not held in Saviynt at the nightly check. */
  NotHeldInSaviynt = 'not-held-in-saviynt',
  /** Scoped to the former unit after a change of position; flagged for review. */
  FormerUnit = 'former-unit',
  /** Interim assignment left unmatched after the cut-over to Saviynt. */
  UnmatchedAtCutover = 'unmatched-at-cutover',
  /** Suspended by an authorised administrator; it can be restored later (UM-FR-011). */
  ByAdministrator = 'by-administrator',
}
