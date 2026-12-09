/** Whether a task may use a permission of its domain or of another domain (AS-CAT-05, AS-TSK-04). */
export enum TaskShareStatus {
  OwnDomain = 'own',
  Shareable = 'shareable',
  Requested = 'requested',
  Approved = 'approved',
  Refused = 'refused',
}
