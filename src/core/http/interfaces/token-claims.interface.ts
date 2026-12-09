/** The claims the simulated identity providers put in a token (SRS-SS-IAMAUTH 5.7, 4.4). */
export interface TokenClaims {
  iss: string;
  sub: string;
  aud: string;
  /** The app the token was issued to (the caller, after an on-behalf-of exchange). */
  azp: string;
  tid: string;
  idp: string;
  name: string;
  amr: string[];
  acr: string;
  scp: string;
  iat: number;
  exp: number;
  jti: string;
  oid?: string;
  udp_cid?: string | null;
  customer_type?: string | null;
  loa?: string;
  /** App roles of a workload identity (no user). */
  roles?: string[];
  /** Who acts, when the token was exchanged on behalf of a user. */
  act?: { sub: string };
}
