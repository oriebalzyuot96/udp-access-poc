/** Which token the console sends. */
export enum BearerChoice {
  /** The session's token, added by the auth interceptor. */
  Session = 'session',
  /** The last access token an answer returned (on-behalf-of, workload). */
  Returned = 'returned',
  /** No Authorization header. */
  None = 'none',
}
