import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

export interface RoleAttachedPolicy {
  id: string;
  name: LocalText | null;
  /** Attached by the platform (ownership); it cannot be removed. */
  locked: boolean;
}
