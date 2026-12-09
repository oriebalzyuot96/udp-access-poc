import type { AuditKind } from '../enums/audit-kind.enum';

export interface AuditEvent {
  id: string;
  at: string;
  kind: AuditKind;
  actorId: string;
  subject: string;
  detail: string;
}
