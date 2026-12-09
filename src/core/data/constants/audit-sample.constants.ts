import { AuditKind } from '../enums/audit-kind.enum';
import { AuditMode } from '../enums/audit-mode.enum';
import type { AuditEvent } from '../interfaces/audit-event.interface';

/**
 * Sample entries so the log shows the three cases AS-AUD-05 names: acting for an establishment, an assisted service
 * and emergency access. Each one keeps the person who acted, the party acted for and the role used (FR-EST-07).
 */
export const AUDIT_SAMPLE: AuditEvent[] = [
  { id: 'EV-S3', at: '2026-12-08T11:42:00+04:00', kind: AuditKind.PortalAction, actorId: 'p-ahmed', subject: 'lic:permit:submit', detail: 'PRM-2207', mode: AuditMode.ActingFor, actedFor: 'est-01', roleUsed: 'r-est-signatory' },
  { id: 'EV-S2', at: '2026-12-07T09:15:00+04:00', kind: AuditKind.PortalAction, actorId: 'p-salem', subject: 'lic:permit:submit', detail: 'PRM-2190', mode: AuditMode.Assisted, actedFor: 'p-sara', roleUsed: 'r-customer' },
  { id: 'EV-S1', at: '2026-12-05T23:04:00+04:00', kind: AuditKind.EmergencyAccess, actorId: 'p-noura', subject: 'break-glass', detail: 'INC-5521', mode: AuditMode.Emergency, actedFor: 'udp-production', roleUsed: 'break-glass' },
];
