/** Faults the API console can inject, to see how the interceptors and toasts handle each one. */
export enum SimulatedFault {
  None = 'none',
  ExpiredToken = 'expired-token',
  Forbidden = 'forbidden',
  RateLimited = 'rate-limited',
  ServerError = 'server-error',
  Unavailable = 'unavailable',
  Timeout = 'timeout',
  Offline = 'offline',
}
