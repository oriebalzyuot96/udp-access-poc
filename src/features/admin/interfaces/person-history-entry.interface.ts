import type { IconName } from '../../../shared/ui';

/** One line of a person's access history (B-05). */
export interface PersonHistoryEntry {
  id: string;
  /** ISO date or date-time. */
  at: string;
  icon: IconName;
  text: string;
  meta?: string;
}
