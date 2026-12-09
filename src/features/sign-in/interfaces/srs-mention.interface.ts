import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** One place the SRS speaks about a subject, with its page in the shared PDF. */
export interface SrsMention {
  ref: string;
  page: number;
  text: TranslationKey;
}
