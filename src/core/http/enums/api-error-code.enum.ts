/** Error codes in the body of a failed answer. Decision reasons (ReasonCode) are passed through as they are. */
export enum ApiErrorCode {
  TokenMissing = 'token_missing',
  TokenExpired = 'token_expired',
  TokenInvalid = 'token_invalid',
  InvalidAudience = 'invalid_audience',
  InvalidGrant = 'invalid_grant',
  InvalidScope = 'invalid_scope',
  InvalidRequest = 'invalid_request',
  RefreshTokenReused = 'refresh_token_reused',
  PkceRequired = 'pkce_required',
  Forbidden = 'forbidden',
  NotFound = 'not_found',
  RateLimited = 'rate_limited',
  ServerError = 'server_error',
  Unavailable = 'service_unavailable',
  Timeout = 'timeout',
  Offline = 'network_offline',
}
