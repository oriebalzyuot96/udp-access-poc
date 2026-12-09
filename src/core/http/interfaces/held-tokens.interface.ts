/** Tokens the BFF keeps for the session. In the real system they never reach the browser. */
export interface HeldTokens {
  personId: string;
  access: string;
  refresh: string | null;
}
