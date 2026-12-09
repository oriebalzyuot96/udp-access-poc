export enum SaviyntRunKind {
  /** The regular pull of changed assignments. */
  Sync = 'sync',
  /** The nightly full comparison. */
  Reconcile = 'reconcile',
  /** Birthright rules sent to Saviynt, which applies them. */
  Birthright = 'birthright',
}
