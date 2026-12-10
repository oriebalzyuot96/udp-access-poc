/**
 * Identity and assignment events that reach the UDP from DGE Entra ID and Saviynt (FRS-UDP-UM UC-05 to UC-07,
 * SRS-SS-AUTHZ AS-ASG-09 to AS-ASG-11). The proof of concept lets an administrator play them to see the effect.
 */
export enum LifecycleKind {
  /** Joiner: DGE creates the account; birthright rules give the base roles with no request (AC-01). */
  Joiner = 'joiner',
  /** Mover: the person changes unit or region (UC-06, AS-ASG-11). */
  Mover = 'mover',
  /** Leaver: DGE disables the account (UC-07). An urgent leaver is cut off at once (FR-EMG-04). */
  Leaver = 'leaver',
  /** Saviynt removes one assignment; the next request is refused (AC-19). */
  SaviyntRemoved = 'saviynt-removed',
  /** A requested role is approved in Saviynt and reaches the UDP (AC-02). */
  SaviyntGranted = 'saviynt-granted',
  /** A domain moves from the interim model to Saviynt (AS-ASG-09, AS-AC-14). */
  Cutover = 'cutover',
}
