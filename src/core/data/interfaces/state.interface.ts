import type { Role } from './role.interface';
import type { Approval } from './approval.interface';
import type { AuditEvent } from './audit-event.interface';
import type { Suspension } from './suspension.interface';
import type { LifecycleEvent } from './lifecycle-event.interface';

export interface State {
  roles: Role[];
  approvals: Approval[];
  audit: AuditEvent[];
  /** Access suspended by an administrator (UM-FR-011). */
  suspensions: Suspension[];
  /** Identity and assignment events played in this session (DGE and Saviynt). */
  lifecycle: LifecycleEvent[];
}
