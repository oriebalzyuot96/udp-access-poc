/** What the auth interceptor needs from the token keeper. */
export interface TokenHandlers {
  /** The current access token; signs in (code exchange) first when there is none. */
  getAccessToken: () => Promise<string | null>;
  /** Uses the refresh token; true when a new access token was issued. */
  refresh: () => Promise<boolean>;
}
