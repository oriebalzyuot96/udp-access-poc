import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** An identity route other than UAE PASS, approved for a stated population and period (FRS-UDP-UM V1.0 UM-FR-031, 11.5). */
export interface AlternativeRouteRow {
  id: string;
  population: TranslationKey;
  reference: string;
  until: string;
  users: number;
}
