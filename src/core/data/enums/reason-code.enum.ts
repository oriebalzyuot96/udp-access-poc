export enum ReasonCode {
  TokenInvalid = 'token_invalid',
  /** FRS-UDP-UM V1.0 UM-FR-038: the user’s access to the UDP is suspended; a valid identity session does not override it. */
  AccessSuspended = 'access_suspended',
  /** UM-FR-069: the user’s access to the UDP has ended. */
  AccessEnded = 'access_ended',
  StepUpRequired = 'step_up_required',
  UpgradeRequired = 'upgrade_required',
  PolicyUnavailable = 'policy_unavailable',
  ChannelNotAllowed = 'channel_not_allowed',
  EstablishmentNotDelegated = 'establishment_not_delegated',
  LicenceInvalid = 'licence_invalid',
  MissingPermission = 'missing_permission',
  OutOfScope = 'out_of_scope',
  NotOwner = 'not_owner',
  PolicyFailed = 'policy_failed',
  SodViolation = 'sod_violation',
  FieldMasked = 'field_masked',
}
