import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** How long the UAE PASS app request stays open before the sign-in gives up. */
export const APPROVAL_SECONDS = 90;
/** Pause between the steps shown while the person comes back from UAE PASS. */
export const RETURN_STEP_MS = 700;
/** Time to read the phone's "done" screen before the page moves on. */
export const PHONE_DONE_MS = 900;

/** What ADAFSA asks UAE PASS to share (the consent screen). */
export const CONSENT_FIELDS: TranslationKey[] = [
  'uaePass.consent.name',
  'uaePass.consent.idn',
  'uaePass.consent.nationality',
  'uaePass.consent.mobile',
  'uaePass.consent.email',
  'uaePass.consent.userType',
];
