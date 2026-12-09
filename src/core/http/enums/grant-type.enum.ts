/** OAuth 2.0 grants the simulated token endpoint accepts (SRS-SS-IAMAUTH 5.7, 10.3, 10.4). */
export enum GrantType {
  AuthorizationCode = 'authorization_code',
  RefreshToken = 'refresh_token',
  OnBehalfOf = 'urn:ietf:params:oauth:grant-type:jwt-bearer',
  ClientCredentials = 'client_credentials',
}
