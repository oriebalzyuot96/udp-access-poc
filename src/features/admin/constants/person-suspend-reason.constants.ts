import { SuspendReason } from '../../../core/data/enums/suspend-reason.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** Why an assignment is suspended, in words for administrators. */
export const PERSON_SUSPEND_REASON: Record<SuspendReason, TranslationKey> = {
  [SuspendReason.NotHeldInSaviynt]: 'person.suspend.notHeldInSaviynt',
  [SuspendReason.FormerUnit]: 'person.suspend.formerUnit',
  [SuspendReason.UnmatchedAtCutover]: 'person.suspend.unmatchedAtCutover',
  [SuspendReason.ByAdministrator]: 'person.suspend.byAdministrator',
};
