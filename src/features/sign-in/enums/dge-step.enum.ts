/** Where the person is in the simulated DGE (Microsoft Entra ID) sign-in. */
export enum DgeStep {
  /** Work e-mail. */
  Account = 'account',
  /** MFA: number matching in the authenticator app. */
  Approve = 'approve',
  Done = 'done',
}
