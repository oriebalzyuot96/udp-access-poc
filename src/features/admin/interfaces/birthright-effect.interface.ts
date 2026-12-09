import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { BirthrightChange } from '../enums/birthright-change.enum';

/** One person who would gain or lose one role if the version were approved today (AS-BRT-03). */
export interface BirthrightEffect {
  id: string;
  personId: string;
  roleId: string;
  change: BirthrightChange;
  /** Separation-of-duties rules the gain would break with roles the person already holds. */
  conflicts: LocalText[];
}
