import type { Domain } from '../../../core/data/enums/domain.enum';
import type { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';
import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import type { Policy } from '../../../core/data/interfaces/policy.interface';
import type { ProtectedField } from '../../../core/data/interfaces/protected-field.interface';
import type { RoleAttachedPolicy } from './role-attached-policy.interface';
import type { RolePermissionLine } from './role-permission-line.interface';
import type { RoleRecordConflict } from './role-record-conflict.interface';
import type { RoleTaskScreens } from './role-task-screens.interface';

/** The live checks of the role builder (B.6.13) and the facts the approver sees (B.6.8). */
export interface RoleAnalysis {
  lines: RolePermissionLine[];
  keys: string[];
  tasks: BusinessTask[];
  /** AS-ROL-06: from the most sensitive permission and the scope. */
  risk: Sensitivity;
  /** AS-ROL-04 (high-sensitivity permission with scope Everywhere) or a platform role (AS-ROL-09). */
  infoSec: boolean;
  /** Domains whose permissions the role holds, other than the platform. */
  ownerDomains: Domain[];
  /** Refused (AS-ROL-05). */
  sameHolder: ConflictRule[];
  sameRecord: RoleRecordConflict[];
  fields: ProtectedField[];
  policies: RoleAttachedPolicy[];
  /** Policies that apply to the role's permissions and can be attached. */
  attachable: Policy[];
  /** AS-OWN-06: a customer role with a permission on an owned resource. */
  ownershipRequired: boolean;
  screens: RoleTaskScreens[];
  /** Direct permissions with no reason (AS-TSK-06). */
  missingReasons: string[];
}
