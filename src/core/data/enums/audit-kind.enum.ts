export enum AuditKind {
  SignIn = 'SignIn',
  AccessDecisionDenied = 'AccessDecision.Denied',
  AccessDecisionAllowed = 'AccessDecision.Allowed',
  RoleSubmitted = 'Role.Submitted',
  RoleApproved = 'Role.Approved',
  RoleRejected = 'Role.Rejected',
  RolePublished = 'Role.Published',
  /** Every use of the access simulator is logged (SRS-SS-AUTHZ B.6.15). */
  SimulatorUsed = 'Simulator.Used',
  RoleDraftSaved = 'Role.DraftSaved',
  RoleVersionStarted = 'Role.VersionStarted',
  RoleRetired = 'Role.Retired',
  ApprovalSubmitted = 'Approval.Submitted',
  ApprovalStepApproved = 'Approval.StepApproved',
  ApprovalChangesRequested = 'Approval.ChangesRequested',
  ApprovalWithdrawn = 'Approval.Withdrawn',
}
