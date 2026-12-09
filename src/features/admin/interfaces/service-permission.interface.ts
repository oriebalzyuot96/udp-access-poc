import type { Permission } from '../../../core/data/interfaces/permission.interface';

/** A permission with the share flag its domain set (AS-CAT-05). Extra field of permissions.json. */
export interface ServicePermission extends Permission {
  shareable?: boolean;
}
