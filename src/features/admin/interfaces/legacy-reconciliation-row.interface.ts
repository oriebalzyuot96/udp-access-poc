/** The reconciliation of one existing application before its old sign-in is retired (FRS-UDP-UM V1.0 10.6, 11.5). */
export interface LegacyReconciliationRow {
  udpApps: string;
  linked: number;
  conflicting: number;
  assisted: number;
  excluded: number;
  unresolved: number;
  /** Unresolved cases with no approved continuity or remediation mechanism: cut-over does not proceed while above zero. */
  critical: number;
  /** Shared company accounts still waiting for named representatives (UM-FR-067). */
  shared: number;
}
