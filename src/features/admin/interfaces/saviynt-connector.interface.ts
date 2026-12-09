export interface SaviyntConnector {
  system: string;
  method: string;
  syncEveryMinutes: number;
  /** Local time of the nightly reconciliation, HH:mm. */
  reconcileAt: string;
  lastSync: string;
  lastReconcile: string;
}
