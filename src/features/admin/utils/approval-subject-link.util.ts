import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';

/** Where the thing an approval item is about lives, for the "Open the item" link; null for role items (they have their own). */
export function approvalSubjectLink(approval: Approval): string | null {
  const before = (sep: string): string => approval.subjectId.split(sep)[0] ?? approval.subjectId;
  switch (approval.kind) {
    case ApprovalKind.RoleChange:
      return null;
    case ApprovalKind.Policy:
      return routeTo(RoutePath.Policy, { id: before('@') });
    case ApprovalKind.BirthrightRule:
      return RoutePath.Birthright;
    case ApprovalKind.PortalGroup:
      return RoutePath.PortalGroups;
    case ApprovalKind.ShareRequest:
    case ApprovalKind.AggregatedOperation:
    case ApprovalKind.TaskChange:
      return routeTo(RoutePath.Task, { id: before('|') });
    case ApprovalKind.Registration:
      return RoutePath.Services;
    case ApprovalKind.AppMapping:
      return RoutePath.Roles;
    case ApprovalKind.CapacityMapping:
      return RoutePath.Delegations;
    case ApprovalKind.PrivilegedActivation:
      return RoutePath.AdminHome;
    case ApprovalKind.InterimAssignment:
      return routeTo(RoutePath.Person, { id: approval.subjectId });
  }
}
