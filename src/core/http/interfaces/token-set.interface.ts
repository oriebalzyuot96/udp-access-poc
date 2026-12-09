/** What the token endpoint returns. */
export interface TokenSet {
  token_type: 'Bearer';
  access_token: string;
  id_token?: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
}
