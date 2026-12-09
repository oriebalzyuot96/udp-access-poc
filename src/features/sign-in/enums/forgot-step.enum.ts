/** The steps of the self-service password reset of a local account (FR-LOC-03, FRS UC-12). */
export enum ForgotStep {
  Identify = 'identify',
  Channel = 'channel',
  Code = 'code',
  Password = 'password',
  Done = 'done',
}
