import type { ReasonCode } from '../../data/enums/reason-code.enum';
import type { Role } from '../../data/interfaces/role.interface';

/** One permission of a business task, as the BFF checks it before a screen opens (AS-TSK-09). */
export interface TaskCheckRow {
  permissionKey: string;
  required: boolean;
  /** The owning domain: the first part of the permission key. */
  domain: string;
  allowed: boolean;
  reason: ReasonCode | null;
  /** The role the person holds that grants it. */
  grantedBy: string | null;
  /** The published roles open to the person that would grant it. */
  wouldGrant: Role[];
}
