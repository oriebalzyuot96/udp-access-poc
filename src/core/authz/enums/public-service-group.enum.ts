/** Groups of public services, by who may use them (SRS-SS-IAMAUTH 4.4, FR-CU-05). */
export enum PublicServiceGroup {
  /** Services for any verified individual. */
  Individual = 'individual',
  /** Services only for UAE citizens. */
  CitizenOnly = 'citizen-only',
  /** Services open to visitors, e.g. personal import of a pet or food. */
  Visitor = 'visitor',
  /** Approved trade services for foreign trade partners. */
  Trade = 'trade',
  /** Only the legacy application the account belongs to (FR-LOC-06). */
  OwnApplication = 'own-application',
}
