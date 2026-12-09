/** B.4 "Effect": allow only when the condition holds, or deny when it holds. Deny wins over allow. */
export enum PolicyEffect {
  AllowOnlyWhen = 'allow-only-when',
  DenyWhen = 'deny-when',
}
