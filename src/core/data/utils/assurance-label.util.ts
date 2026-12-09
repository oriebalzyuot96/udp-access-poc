import type { TranslationKey } from '../../i18n/types/translation-key.type';
import type { Assurance } from '../enums/assurance.enum';

/** The key that names a sign-in assurance in the page language. */
export function assuranceKey(assurance: Assurance): TranslationKey {
  return `assurance.${assurance}` as TranslationKey;
}
