import type { StoreAction } from '../enums/store-action.enum';
import type { Role } from '../interfaces/role.interface';
import type { Approval } from '../interfaces/approval.interface';
import type { AuditEvent } from '../interfaces/audit-event.interface';

export type Action =
  | { type: StoreAction.Load; roles: Role[]; approvals: Approval[] }
  | { type: StoreAction.SubmitRole; role: Role; actorId: string; at: string }
  | { type: StoreAction.Decide; approvalId: string; approve: boolean; actorId: string; at: string }
  | { type: StoreAction.Audit; event: Omit<AuditEvent, 'id'> };
