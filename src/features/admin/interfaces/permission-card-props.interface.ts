import type { Permission } from '../../../core/data/interfaces/permission.interface';

export interface PermissionCardProps {
  permission: Permission;
  /** The policies that govern this permission (their ids). */
  policies: string[];
}
