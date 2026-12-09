import type { AuditKind } from '../enums/audit-kind.enum';
import type { AuditMode } from '../enums/audit-mode.enum';

export interface AuditEvent {
  id: string;
  at: string;
  kind: AuditKind;
  actorId: string;
  subject: string;
  detail: string;
  /** AS-AUD-05 / FR-EST-07: how the actor acted, for whom (establishment, customer or environment) and with which role. */
  mode?: AuditMode;
  actedFor?: string;
  roleUsed?: string;
  /** AS-AUD-08 / AS-CMP-08: shared by every event of one request, approval item or composite operation. */
  correlationId?: string;
}
