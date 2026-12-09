import type { LocalText } from '../../i18n/interfaces/local-text.interface';

/** Why a permission was added directly instead of through a task (AS-TSK-06). */
export interface RoleReason {
  permission: string;
  note: LocalText;
}
