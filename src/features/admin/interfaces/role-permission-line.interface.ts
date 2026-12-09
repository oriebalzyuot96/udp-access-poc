import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';
import type { Permission } from '../../../core/data/interfaces/permission.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** One permission the role expands to, and where it comes from. */
export interface RolePermissionLine {
  key: string;
  permission: Permission | undefined;
  /** The tasks in the role that need it (removing it removes them, AS-TSK-07). */
  tasks: BusinessTask[];
  direct: boolean;
  reason: LocalText | null;
  /** A read owned by another domain, shared with this one. */
  shared: boolean;
  /** Not allowed in this role: another domain's non-read permission in a domain role (AS-BR-03). */
  foreign: boolean;
}
