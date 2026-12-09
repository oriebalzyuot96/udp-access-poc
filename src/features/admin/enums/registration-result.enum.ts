/** What the Authorization Service answered to one registration call (SRS-SS-AUTHZ B.3). */
export enum RegistrationResult {
  Accepted = 'accepted',
  /** Same hash: nothing changes (AS-CAT-08). */
  Unchanged = 'unchanged',
  /** A removed permission is still used by a role: 409, the version stays not ready (AS-CAT-04). */
  Blocked = 'blocked',
  /** Production accepts only a hash already registered in UAT (AS-CAT-09). */
  RefusedNotInUat = 'refused-not-in-uat',
  /** A service may register only in its own domain (AS-CAT-08). */
  RefusedDomain = 'refused-domain',
}
