/** Why the local account must be reset before it can sign in. */
export enum LockedReason {
  /** The allowed wrong passwords were used (AC-23). */
  Attempts = 'attempts',
  /** The legacy application kept no password that can be checked. */
  NoPassword = 'no-password',
}
