import type { TranslationKey } from '../../i18n/types/translation-key.type';

/** The texts for one decision outcome. None of them may contain a permission key, rule id, reason code or trace (AS-DEC-15). */
export interface UserMessageEntry {
  /** Staff portals. */
  staff: TranslationKey;
  /** Staff portals, when a role that would allow it is known: the text has a {role} placeholder for its display name. */
  staffWithRole?: TranslationKey;
  /** Customer portals: a plain message and the remedy in business terms. */
  customer: TranslationKey;
}
