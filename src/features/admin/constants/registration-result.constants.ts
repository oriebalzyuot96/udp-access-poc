import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { RegistrationResult } from '../enums/registration-result.enum';

export const REGISTRATION_RESULT: Record<RegistrationResult, { label: TranslationKey; tone: UiTone }> = {
  [RegistrationResult.Accepted]: { label: 'services.result.accepted', tone: UiTone.Success },
  [RegistrationResult.Unchanged]: { label: 'services.result.unchanged', tone: UiTone.Neutral },
  [RegistrationResult.Blocked]: { label: 'services.result.blocked', tone: UiTone.Danger },
  [RegistrationResult.RefusedNotInUat]: { label: 'services.result.refusedNotInUat', tone: UiTone.Warning },
  [RegistrationResult.RefusedDomain]: { label: 'services.result.refusedDomain', tone: UiTone.Warning },
};
