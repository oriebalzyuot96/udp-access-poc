import type { Language } from '../../appearance/enums/language.enum';
import type { TranslationKey } from '../types/translation-key.type';
import type { TranslationParams } from '../types/translation-params.type';
import type { LocalText } from './local-text.interface';

export interface I18nValue {
  lang: Language;
  isRtl: boolean;
  setLang: (lang: Language) => void;
  /** Translates a key; {name} placeholders are filled from params. React's answer to a translate pipe. */
  t: (key: TranslationKey, params?: TranslationParams) => string;
  /** Picks the current language from a bilingual value in the data. */
  local: (text: LocalText) => string;
  formatDate: (iso: string) => string;
  formatDateTime: (iso: string) => string;
  formatNumber: (n: number) => string;
}
