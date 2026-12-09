/** Who is signing in, chosen first on the sign-in page. */
export enum UserKind {
  /** ADAFSA staff and contractors: DGE Entra ID with MFA. */
  Internal = 'internal',
  /** Customers, establishments and suppliers: UAE PASS (or an old password account). */
  External = 'external',
}
