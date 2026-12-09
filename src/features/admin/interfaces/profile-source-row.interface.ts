import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** One item of profile information: where it comes from, who may change it in UDP and who sees it (FRS 11.2). */
export interface ProfileSourceRow {
  id: string;
  item: TranslationKey;
  source: TranslationKey;
  changedBy: TranslationKey;
  seenBy: TranslationKey;
}
