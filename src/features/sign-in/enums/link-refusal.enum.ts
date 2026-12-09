/** Why a link was not made. */
export enum LinkRefusal {
  /** The two identities are not the same person. */
  Mismatch = 'mismatch',
  /** The UAE PASS account is basic (SOP1): it must be upgraded first. */
  NotVerified = 'not-verified',
  Unavailable = 'unavailable',
}
