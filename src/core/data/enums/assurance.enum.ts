/** Sign-in assurance: MFA for staff, SOP level for UAE PASS users (SRS-SS-IAMAUTH 1.2). */
export enum Assurance {
  Mfa = 'mfa',
  Password = 'password',
  Sop1 = 'SOP1',
  Sop2 = 'SOP2',
  Sop3 = 'SOP3',
  Local = 'LOCAL',
}
