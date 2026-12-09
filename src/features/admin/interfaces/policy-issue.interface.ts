import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { TranslationParams } from '../../../core/i18n/types/translation-params.type';

/** Something that stops a policy from being saved or submitted. */
export interface PolicyIssue {
  key: TranslationKey;
  params?: TranslationParams;
}
