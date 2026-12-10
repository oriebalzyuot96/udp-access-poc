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
  EmergencyAccess = 'Emergency.Access',
  AccessRestored = 'Access.Restored',
  AccessEnded = 'Access.Ended',
  FormerOwnerHistoryRead = 'Ownership.FormerOwnerHistoryRead',
  /** FR-CH-04: a request outside a portal’s group. */
  SecurityChannel = 'Security.ChannelViolation',
  /** Identity events from DGE and assignment events from Saviynt (UC-05 to UC-07, AS-ASG-09 to 11). */
  IdentityJoined = 'Identity.Joined',
  IdentityMoved = 'Identity.Moved',
  IdentityLeft = 'Identity.Left',
  AssignmentRemoved = 'Assignment.RemovedInSaviynt',
  AssignmentGranted = 'Assignment.GrantedInSaviynt',
  SaviyntCutover = 'Saviynt.Cutover',
  /** AS-AUD-01: each kind of approved item writes its own event, not only the generic approval step. */
  InterimAssignmentApproved = 'Assignment.InterimApproved',
  PolicyPublished = 'Policy.Published',
  BirthrightRulePublished = 'BirthrightRule.Published',
  RegistrationPublished = 'Registration.Published',
  CompositePublished = 'CompositeOperation.Published',
  PortalGroupChanged = 'PortalGroup.Changed',
  ShareApproved = 'Share.Approved',
  TaskPublished = 'Task.Published',
  AppMappingChanged = 'AppMapping.Changed',
  PrivilegedActivated = 'Privileged.Activated',
  /** FR-DP-01 / AS-FLD-04: a domain owner approved the data classes of a resource. */
  DataClassesApproved = 'DataClasses.Approved',
  /** UM-FR-056 / FR-LOC-02: two application accounts merged into one, or kept apart, after review. */
  AccountsMerged = 'Account.Merged',
  /** AS-DLG-08: the nightly comparison with the Delegation service ended a delegation it no longer holds. */
  DelegationEnded = 'Delegation.Ended',
  /** FR-AST-01/02: a service-centre employee started or ended a session for a walk-in customer. */
  /** AS-ROL-07: a request to Saviynt to move a role’s holders to another role before it is retired. */
  HoldersMoveRequested = 'Role.HoldersMoveRequested',
  /** AS-OWN-05: a change of owner of a farm, requested and then approved. */
  FarmTransferRequested = 'Farm.TransferRequested',
  FarmTransferApproved = 'Farm.TransferApproved',
  /** UC-04 / UC-08: a foreign partner registration decided; a supplier engineer’s access extended or ended. */
  PartnerRegistrationDecided = 'Partner.RegistrationDecided',
  SupplierAccessExtended = 'Supplier.AccessExtended',
  SupplierAccessEnded = 'Supplier.AccessEnded',
  AssistedStarted = 'Assisted.Started',
  AssistedEnded = 'Assisted.Ended',
  CapacityMappingChanged = 'CapacityMapping.Changed',
  AccountsKeptApart = 'Account.KeptApart',
}
