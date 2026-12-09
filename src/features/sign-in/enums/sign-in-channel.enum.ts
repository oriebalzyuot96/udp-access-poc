/**
 * Where the person came from before signing in. TAMM is a channel, not an identity provider
 * (SRS-SS-IAMAUTH DR-06): a person arriving from TAMM still signs in with UAE PASS.
 */
export enum SignInChannel {
  /** Straight to the UDP portal or app. */
  Direct = 'direct',
  /** Handed over from TAMM, already signed in to UAE PASS (SRS-SS-IAMAUTH 4.4, FR-CU-01). */
  Tamm = 'tamm',
}
