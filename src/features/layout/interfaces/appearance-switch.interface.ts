import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** An on/off reading setting. */
export interface AppearanceSwitch {
  key: 'readableFont' | 'cairoFont' | 'underlineLinks';
  label: TranslationKey;
  hint: TranslationKey;
}
