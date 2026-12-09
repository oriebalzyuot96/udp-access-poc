/** What the signed-in customer may do, from how they signed in this time (SRS-SS-IAMAUTH 4.4, 5.14). */
export enum CustomerStanding {
  /** UAE PASS SOP2 or SOP3: may submit and act for an establishment. */
  Verified = 'verified',
  /** UAE PASS SOP1: browse and drafts only (FR-CU-05/06). */
  Basic = 'basic',
  /** A local account of a legacy application, not linked to UAE PASS (FR-LOC-06). */
  Local = 'local',
  /** A local account already linked to UAE PASS, signed in with the password this time: loa stays LOCAL. */
  LocalLinked = 'local-linked',
}
