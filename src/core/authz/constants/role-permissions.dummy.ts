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
    page(P.AdminDelegations, A.Export, A.Edit, A.Reconcile),
    page(P.AdminAssisted),
    // FRS-UDP-UM V1.0 9.5: the platform administrator approves nothing; he sees the external accounts.
    page(P.AdminExternal),
    page(P.AdminPortalGroups, A.Edit, A.Export),
    page(P.AdminReports, A.Export, A.Reconcile),
    page(P.AdminSimulator, A.Simulate),
    page(P.AdminBirthright, A.Create, A.Edit, A.Retire),
  ],
  [AdminRole.DomainAdmin]: [
    page(P.AdminHome),
    // FRS-UDP-UM V1.0 9.5: suspending a user’s access belongs to the UDP Access Administrator only.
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
    // SRS-SS-IAMAUTH UT-09: ADAFSA approves or rejects each foreign trade partner registration. Who approves is still open
    // (FRS-UDP-UM V1.0 UC-04); in this demonstration, Information Security.
    page(P.AdminExternal, A.Approve, A.Reject),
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
  ],
  [AdminRole.DelegationOfficer]: [
    page(P.AdminHome),
    page(P.AdminDelegations),
    // UT-11: the delegation officer sits in Customer Services and serves walk-in customers.
    page(P.AdminAssisted),
    // B.1: "Reports: delegations only". The Reports page shows only its delegations tab to this role.
    page(P.AdminReports, A.Export),
  ],
  // FRS-UDP-UM V1.0 9.5, UC-17: search and view users, suspend, restore or end their access to the UDP. No request, no approval, no export.
  [AdminRole.AccessAdmin]: [
    page(P.AdminHome),
    page(P.AdminUdpAccess, A.Suspend, A.EndAccess),
  ],
};
