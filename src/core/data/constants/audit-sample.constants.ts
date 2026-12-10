import { AuditKind } from '../enums/audit-kind.enum';
import { AuditMode } from '../enums/audit-mode.enum';
import type { AuditEvent } from '../interfaces/audit-event.interface';

/**
 * Sample entries so the log shows the three cases AS-AUD-05 names: acting for an establishment, an assisted service
 * and emergency access. Each one keeps the person who acted, the party acted for and the role used (FR-EST-07).
 */
export const AUDIT_SAMPLE: AuditEvent[] = [
  // AS-AUD-04: allowed decisions write no event of their own; the log shows denials and the access keys of 5.13.
  // AC-12 / AS-CMP-08: a refusal deep in a chain keeps the correlation id of the request that started it.
  { id: 'EV-S5', at: '2026-12-08T14:20:02+04:00', kind: AuditKind.AccessDecisionDenied, actorId: 'p-ahmed', subject: 'fees:payment:create', detail: 'payments-svc ← permits-svc (OBO)', correlationId: 'corr-7f3a', mode: AuditMode.ActingFor, actedFor: 'est-01', roleUsed: 'r-est-signatory' },
  { id: 'EV-S4', at: '2026-12-08T10:05:02+04:00', kind: AuditKind.AccessDecisionDenied, actorId: 'p-fatima', subject: 'lic:permit:read', detail: 'ah.farm-report → licensing-svc', correlationId: 'corr-2c91' },
  { id: 'EV-S2', at: '2026-12-07T09:15:00+04:00', kind: AuditKind.AssistedStarted, actorId: 'p-salem', subject: 'assisted-service', detail: 'TCK-2190', mode: AuditMode.Assisted, actedFor: 'p-sara', roleUsed: 'r-customer' },
  { id: 'EV-S1', at: '2026-12-05T23:04:00+04:00', kind: AuditKind.EmergencyAccess, actorId: 'p-noura', subject: 'break-glass', detail: 'INC-5521', mode: AuditMode.Emergency, actedFor: 'udp-production', roleUsed: 'break-glass' },
];
