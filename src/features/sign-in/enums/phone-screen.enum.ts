/** What the simulated UAE PASS app shows on the phone. */
export enum PhoneScreen {
  Request = 'request',
  /** The person tapped a number that is not the one in the browser: the request is refused. */
  Wrong = 'wrong',
  Consent = 'consent',
  Done = 'done',
}
