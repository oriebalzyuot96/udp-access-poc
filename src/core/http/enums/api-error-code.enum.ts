/**
 * Error codes in the body of a failed answer. The resource-API codes follow the SRS-SS-IAMAUTH error contract
 * (VE-001..008): one generic 401 body for every authentication failure (SDK-AUTH-FR-050), AUTH_* for the rest.
 * The OAuth endpoints keep the RFC 6749 codes (invalid_grant, invalid_scope…).
 */
export enum ApiErrorCode {
  /** VE-001 / VE-002: missing, expired or invalid token, wrong audience or issuer. Same body for every reason. */
  Unauthenticated = 'AUTH_UNAUTHENTICATED',
  /** VE-003: permission not granted. */
  Forbidden = 'AUTH_FORBIDDEN',
  /** VE-004: SOP level (or MFA) below the minimum. */
  LoaInsufficient = 'AUTH_LOA_INSUFFICIENT',
  /** VE-005: record not owned, or not there. */
  NotFound = 'NOT_FOUND',
  /** VE-006: acting-for not verified. */
  DelegationInvalid = 'AUTH_DELEGATION_INVALID',
  /** VE-007: keys or bundle unavailable past the limit. */
  DependencyUnavailable = 'AUTH_DEPENDENCY_UNAVAILABLE',
  /** VE-008: breaking permission change at start-up. */
  RegistrationConflict = 'AUTH_REGISTRATION_CONFLICT',
  InvalidGrant = 'invalid_grant',
  InvalidScope = 'invalid_scope',
  InvalidRequest = 'invalid_request',
  PkceRequired = 'pkce_required',
  RateLimited = 'rate_limited',
  ServerError = 'server_error',
  Unavailable = 'service_unavailable',
  Timeout = 'timeout',
  Offline = 'network_offline',
}
