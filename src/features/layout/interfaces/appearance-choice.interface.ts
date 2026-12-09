import type { IconName } from '../../../shared/ui';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** One option of a panel setting, as data: its value and translation keys. */
export interface AppearanceChoice<T extends string> {
  value: T;
  label: TranslationKey;
  hint?: TranslationKey;
  icon?: IconName;
}
