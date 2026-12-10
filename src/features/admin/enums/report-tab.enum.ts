/** The tabs of Reports and reconciliation (Wireframe B-19). */
export enum ReportTab {
  WhoCanDo = 'who',
  Reconciliation = 'reconciliation',
  Dormant = 'dormant',
  Denials = 'denials',
  Audit = 'audit',
  /** The existing applications whose accounts move to External ID (UC-14). */
  Accounts = 'accounts',
  /** Conflict rules, Saviynt refusals, review campaigns, change history (UM-FR-048, UM-FR-050, AS-RPT-02, AC-05). */
  Controls = 'controls',
  /** FRS-UDP-UM V1.0 11.5: company representation, legacy reconciliation, alternative routes, corporate revocations. */
  External = 'external',
  /** The only tab the delegation officer sees (B.1). */
  Delegations = 'delegations',
}
