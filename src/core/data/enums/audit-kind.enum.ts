export enum AuditKind {
  SignIn = 'SignIn',
  AccessDecisionDenied = 'AccessDecision.Denied',
  AccessDecisionAllowed = 'AccessDecision.Allowed',
  /** FRS-UDP-UM V1.0 UM-FR-068: kept apart from a refusal; an invalid or insufficient token is an authentication failure. */
  AuthenticationFailed = 'Authentication.Failed',
  /** UM-FR-068, BR-UM-16: the decision could not be made in time; recorded as an unavailability, not as an absence of right. */
  AccessDecisionUnavailable = 'AccessDecision.TemporarilyUnavailable',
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
  AccessSuspended = 'Access.Suspended',
  PortalAction = 'Portal.Action',
  DataRequest = 'Data.Request',
  ProfileChanged = 'Profile.Changed',
  RepresentativeChanged = 'Establishment.RepresentativeChanged',
  Exported = 'Export.Done',
  ExportRefused = 'Export.OverLimit',
  ExportAlert = 'Export.UnusualVolume',
  EmergencyAccess = 'EmergencyAccess.Used',
  AccessRestored = 'Access.Restored',
  AccessEnded = 'Access.Ended',
  /** FR-CH-04: a request outside a portal’s group. */
  SecurityChannel = 'Security.ChannelViolation',
  /** AS-AUD-01: each kind of approved item writes its own event, not only the generic approval step. */
  InterimAssignmentApproved = 'Assignment.InterimApproved',
  PolicyPublished = 'Policy.Published',
  BirthrightRulePublished = 'BirthrightRule.Published',
  RegistrationPublished = 'Registration.Published',
  CompositePublished = 'CompositeOperation.Published',
  PortalGroupChanged = 'PortalGroup.Changed',
  ShareApproved = 'PermissionShare.Approved',
  TaskPublished = 'Task.Published',
  AppMappingChanged = 'AppMapping.Changed',
  /** AS-DLG-08: the nightly comparison with the Delegation service ended a delegation it no longer holds. */
  DelegationEnded = 'Delegation.Ended',
  /** UC-04 / UC-08: a foreign partner registration decided; a supplier engineer’s access ended. */
  PartnerRegistrationDecided = 'Partner.RegistrationDecided',
  SupplierAccessEnded = 'Supplier.AccessEnded',
  /** FR-AST-01/02: a service-centre employee started or ended a session for a walk-in customer (SRS-SS-AUTHZ action keys). */
  AssistedStarted = 'AssistedService.Started',
  AssistedEnded = 'AssistedService.Ended',
}
