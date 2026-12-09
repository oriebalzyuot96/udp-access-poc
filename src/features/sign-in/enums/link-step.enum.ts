/** The steps of linking a local account to UAE PASS in one session (FR-LOC-07, AC-22). */
export enum LinkStep {
  /** Proof 1: signed in with the local account. */
  Local = 'local',
  /** Proof 2: the UAE PASS account. */
  Identify = 'identify',
  Approve = 'approve',
  Linking = 'linking',
  Linked = 'linked',
  Refused = 'refused',
}
