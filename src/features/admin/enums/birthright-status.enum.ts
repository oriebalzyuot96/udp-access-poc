/** Where a birthright rule version is in its life (SRS-SS-AUTHZ B.6.19). */
export enum BirthrightStatus {
  /** Being written by its maker; nobody else acts on it yet. */
  Draft = 'draft',
  /** Submitted: waiting for the second admin of the domain, and InfoSec for a high-risk role. */
  InApproval = 'in-approval',
  /** Approved and published to Saviynt as a birthright policy. Read-only. */
  Published = 'published',
  /** Replaced by a later version, or retired. */
  Retired = 'retired',
}
