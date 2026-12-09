import type { Role } from './role.interface';
import type { Approval } from './approval.interface';
import type { AuditEvent } from './audit-event.interface';

export interface State {
  roles: Role[];
  approvals: Approval[];
  audit: AuditEvent[];
}
