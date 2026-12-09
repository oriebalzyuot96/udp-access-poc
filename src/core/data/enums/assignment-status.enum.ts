/** FRS-UDP-UM 10.1, role assignment level. "Expiring" is not a status: it is an indicator on an active assignment. */
export enum AssignmentStatus {
  PendingExecution = 'pending',
  Active = 'active',
  Suspended = 'suspended',
  Ended = 'ended',
}
