import { ActionType as A } from '../enums/action-type.enum';
import { AdminRole } from '../enums/admin-role.enum';
import { PageKey as P } from '../enums/page-key.enum';
import type { UserPagePermission } from '../interfaces/user-page-permission.interface';

const page = (pageKey: P, ...actions: A[]): UserPagePermission => ({ pageKey, actions: [A.View, ...actions] });
const DECIDE = [A.Approve, A.Reject, A.RequestChanges];

/**
 * DUMMY DATA. In the real system the permission list comes with the user from the API.
 * Built from the SRS-SS-AUTHZ B.1 screen map: a page missing here is hidden for that role.
 * Domain limits (own domain, delegations only) are applied by the pages from the person's domains.
 */
export const ROLE_PERMISSIONS: Record<AdminRole, UserPagePermission[]> = {
  [AdminRole.PlatformAdmin]: [
    page(P.AdminHome),
    page(P.AdminPeople, A.Export),
    page(P.AdminApprovals, ...DECIDE, A.Withdraw),
    page(P.AdminRoles, A.Create, A.Edit, A.Retire),
    page(P.AdminPolicies, A.Create, A.Edit, A.Retire),
    page(P.AdminServices, A.Reconcile, A.Export),
    page(P.AdminTasks, A.Export),
    page(P.AdminDelegations, A.Export),
    page(P.AdminPortalGroups, A.Edit, A.Export),
    page(P.AdminReports, A.Export, A.Reconcile),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright, A.Create, A.Edit, A.Retire),
    page(P.AdminSaviynt, A.Sync, A.Reconcile),
    page(P.AdminAudit, A.Export),
  ],
  [AdminRole.DomainAdmin]: [
    page(P.AdminHome),
    page(P.AdminPeople, A.InterimAssign, A.Export),
    page(P.AdminApprovals, ...DECIDE, A.Withdraw),
    page(P.AdminRoles, A.Create, A.Edit, A.Retire),
    page(P.AdminPolicies, A.Create, A.Edit, A.Retire),
    page(P.AdminServices, A.Export),
    page(P.AdminTasks, A.Export),
    page(P.AdminPortalGroups),
    page(P.AdminReports, A.Export),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright, A.Create, A.Edit, A.Retire),
    page(P.AdminSaviynt),
    page(P.AdminAudit, A.Export),
  ],
  [AdminRole.DomainOwner]: [
    page(P.AdminHome),
    page(P.AdminPeople, A.Export),
    page(P.AdminApprovals, ...DECIDE),
    page(P.AdminRoles),
    page(P.AdminPolicies),
    page(P.AdminServices),
    page(P.AdminTasks, A.ApproveShare),
    page(P.AdminPortalGroups),
    page(P.AdminReports, A.Export),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright),
    page(P.AdminSaviynt),
    page(P.AdminAudit),
  ],
  [AdminRole.InfoSec]: [
    page(P.AdminHome),
    page(P.AdminPeople, A.Export),
    page(P.AdminApprovals, ...DECIDE),
    page(P.AdminRoles),
    page(P.AdminPolicies),
    page(P.AdminServices),
    page(P.AdminTasks),
    page(P.AdminDelegations, A.Export),
    page(P.AdminPortalGroups, A.ApproveExternal, A.Export),
    page(P.AdminReports, A.Export),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright, A.Approve),
    page(P.AdminSaviynt),
    page(P.AdminAudit, A.Export),
  ],
  [AdminRole.Auditor]: [
    page(P.AdminHome),
    page(P.AdminPeople, A.Export),
    page(P.AdminApprovals, A.Export),
    page(P.AdminRoles, A.Export),
    page(P.AdminPolicies, A.Export),
    page(P.AdminServices, A.Export),
    page(P.AdminTasks, A.Export),
    page(P.AdminDelegations, A.Export),
    page(P.AdminPortalGroups, A.Export),
    page(P.AdminReports, A.Export),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright, A.Export),
    page(P.AdminSaviynt),
    page(P.AdminAudit, A.Export),
  ],
  [AdminRole.DelegationOfficer]: [
    page(P.AdminHome),
    page(P.AdminDelegations),
    // B.1: "Reports: delegations only". The Reports page shows only its delegations tab to this role.
    page(P.AdminReports, A.Export),
  ],
};
