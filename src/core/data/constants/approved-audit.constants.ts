import { ApprovalKind } from '../enums/approval-kind.enum';
import { AuditKind } from '../enums/audit-kind.enum';

/** AS-AUD-01, NFR-08: the event an approved item writes, by kind. A role is handled on its own (approved, then published or retired). */
export const APPROVED_AUDIT: Record<ApprovalKind, AuditKind> = {
  [ApprovalKind.RoleChange]: AuditKind.RolePublished,
  [ApprovalKind.InterimAssignment]: AuditKind.InterimAssignmentApproved,
  [ApprovalKind.Policy]: AuditKind.PolicyPublished,
  [ApprovalKind.BirthrightRule]: AuditKind.BirthrightRulePublished,
  [ApprovalKind.Registration]: AuditKind.RegistrationPublished,
  [ApprovalKind.AggregatedOperation]: AuditKind.CompositePublished,
  [ApprovalKind.PortalGroup]: AuditKind.PortalGroupChanged,
  [ApprovalKind.ShareRequest]: AuditKind.ShareApproved,
  [ApprovalKind.TaskChange]: AuditKind.TaskPublished,
  [ApprovalKind.AppMapping]: AuditKind.AppMappingChanged,
  [ApprovalKind.PrivilegedActivation]: AuditKind.PrivilegedActivated,
  [ApprovalKind.CapacityMapping]: AuditKind.CapacityMappingChanged,
};
