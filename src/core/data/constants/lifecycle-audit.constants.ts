import { AuditKind } from '../enums/audit-kind.enum';
import { LifecycleKind } from '../enums/lifecycle-kind.enum';

/** The audit event each identity or assignment event writes (NFR-08, AS-AUD-01). */
export const LIFECYCLE_AUDIT: Record<LifecycleKind, AuditKind> = {
  [LifecycleKind.Joiner]: AuditKind.IdentityJoined,
  [LifecycleKind.Mover]: AuditKind.IdentityMoved,
  [LifecycleKind.Leaver]: AuditKind.IdentityLeft,
  [LifecycleKind.SaviyntRemoved]: AuditKind.AssignmentRemoved,
  [LifecycleKind.SaviyntGranted]: AuditKind.AssignmentGranted,
  [LifecycleKind.Cutover]: AuditKind.SaviyntCutover,
};
