import type { Suspension } from './suspension.interface';
import type { ResourceType } from './resource-type.interface';
import type { Permission } from './permission.interface';
import type { BusinessTask } from './business-task.interface';
import type { Role } from './role.interface';
import type { Person } from './person.interface';
import type { Assignment } from './assignment.interface';
import type { Establishment } from './establishment.interface';
import type { Delegation } from './delegation.interface';
import type { UdpRecord } from './udp-record.interface';
import type { Policy } from './policy.interface';
import type { ConflictRule } from './conflict-rule.interface';
import type { Approval } from './approval.interface';

/** Everything the POC shows. It lives in public/data/en and public/data/ar, so it can change without touching code. */
export interface AccessData {
  /** Users whose access to the UDP is suspended or ended (FRS-UDP-UM V1.0 UM-FR-038); checked before every protected operation. */
  accessHolds?: Suspension[];
  resources: ResourceType[];
  permissions: Permission[];
  tasks: BusinessTask[];
  roles: Role[];
  people: Person[];
  assignments: Assignment[];
  establishments: Establishment[];
  delegations: Delegation[];
  records: UdpRecord[];
  policies: Policy[];
  conflicts: ConflictRule[];
  approvals: Approval[];
}
