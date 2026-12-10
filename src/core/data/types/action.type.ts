import type { StoreAction } from '../enums/store-action.enum';
import type { Role } from '../interfaces/role.interface';
import type { Approval } from '../interfaces/approval.interface';
import type { AuditEvent } from '../interfaces/audit-event.interface';
import type { Person } from '../interfaces/person.interface';
import type { LifecycleEvent } from '../interfaces/lifecycle-event.interface';

export type Action =
  | { type: StoreAction.Load; roles: Role[]; approvals: Approval[] }
  | { type: StoreAction.SaveRoleDraft; role: Role; actorId: string; at: string }
  | { type: StoreAction.SubmitRole; role: Role; approval: Approval }
  | { type: StoreAction.SubmitApproval; approval: Approval }
  | { type: StoreAction.Approve; approvalId: string; actor: Person; at: string; note?: string }
  | { type: StoreAction.RequestChanges; approvalId: string; actor: Person; at: string; note: string }
  | { type: StoreAction.Reject; approvalId: string; actor: Person; at: string; note: string }
  | { type: StoreAction.Withdraw; approvalId: string; actorId: string; at: string }
  | { type: StoreAction.NewRoleVersion; roleId: string; newId: string; actorId: string; at: string }
  | { type: StoreAction.RetireRole; approval: Approval }
  | { type: StoreAction.Audit; event: Omit<AuditEvent, 'id'> }
  | { type: StoreAction.SuspendPerson; personId: string; actorId: string; at: string; reason: string }
  | { type: StoreAction.RestorePerson; personId: string; actorId: string; at: string }
  | { type: StoreAction.EndAccess; personId: string; actorId: string; at: string; reason: string }
  | { type: StoreAction.Lifecycle; event: Omit<LifecycleEvent, 'id'> };
