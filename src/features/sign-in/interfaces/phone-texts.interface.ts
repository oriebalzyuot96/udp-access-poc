import type { IconName } from '../../../shared/ui';

/** What the simulated phone app shows, when it is not UAE PASS (for example an authenticator app). */
export interface PhoneTexts {
  /** Accessible name of the drawing. */
  label: string;
  app: string;
  icon: IconName;
  request: string;
  requestTitle: string;
  requestText: string;
}
