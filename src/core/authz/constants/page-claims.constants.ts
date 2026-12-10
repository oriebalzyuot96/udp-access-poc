import { RoutePath } from '../../routes/enums/route-path.enum';
import { ActionType } from '../enums/action-type.enum';
import { AdminRole } from '../enums/admin-role.enum';
import { PageKey } from '../enums/page-key.enum';
import type { TranslationKey } from '../../i18n/types/translation-key.type';
import type { PageClaim } from '../interfaces/page-claim.interface';

/** What each admin route needs (like Digital Contracts' pagesClaimsConstant). */
export const PAGE_CLAIMS: Partial<Record<RoutePath, PageClaim>> = {
  [RoutePath.AdminHome]: { pageKey: PageKey.AdminHome },
  [RoutePath.People]: { pageKey: PageKey.AdminPeople },
  [RoutePath.Person]: { pageKey: PageKey.AdminPeople },
  [RoutePath.Approvals]: { pageKey: PageKey.AdminApprovals },
  [RoutePath.Approval]: { pageKey: PageKey.AdminApprovals },
  [RoutePath.Services]: { pageKey: PageKey.AdminServices },
  [RoutePath.Resource]: { pageKey: PageKey.AdminServices },
  [RoutePath.Tasks]: { pageKey: PageKey.AdminTasks },
  [RoutePath.Task]: { pageKey: PageKey.AdminTasks },
  [RoutePath.Policies]: { pageKey: PageKey.AdminPolicies },
  [RoutePath.Policy]: { pageKey: PageKey.AdminPolicies },
  [RoutePath.PolicyNew]: { pageKey: PageKey.AdminPolicies, actions: [ActionType.Create] },
  [RoutePath.PortalGroups]: { pageKey: PageKey.AdminPortalGroups },
  [RoutePath.Reports]: { pageKey: PageKey.AdminReports },
  [RoutePath.Birthright]: { pageKey: PageKey.AdminBirthright },
  [RoutePath.Interim]: { pageKey: PageKey.AdminPeople, actions: [ActionType.InterimAssign] },
  [RoutePath.Roles]: { pageKey: PageKey.AdminRoles },
  [RoutePath.Role]: { pageKey: PageKey.AdminRoles },
  [RoutePath.RoleNew]: { pageKey: PageKey.AdminRoles, actions: [ActionType.Create] },
  [RoutePath.Simulator]: { pageKey: PageKey.AdminSimulator },
  [RoutePath.Delegations]: { pageKey: PageKey.AdminDelegations },
  [RoutePath.Assisted]: { pageKey: PageKey.AdminAssisted },
  [RoutePath.External]: { pageKey: PageKey.AdminExternal },
  [RoutePath.UdpAccess]: { pageKey: PageKey.AdminUdpAccess },
};

export const ACTION_LABEL: Record<ActionType, TranslationKey> = {
  [ActionType.View]: 'action.view',
  [ActionType.Create]: 'action.create',
  [ActionType.Edit]: 'action.edit',
  [ActionType.Delete]: 'action.delete',
  [ActionType.Export]: 'action.export',
  [ActionType.Approve]: 'action.approve',
  [ActionType.Reject]: 'action.reject',
  [ActionType.Sync]: 'action.sync',
  [ActionType.Reconcile]: 'action.reconcile',
  [ActionType.InterimAssign]: 'action.interimAssign',
  [ActionType.Simulate]: 'action.simulate',
  [ActionType.RequestChanges]: 'action.requestChanges',
  [ActionType.Withdraw]: 'action.withdraw',
  [ActionType.Retire]: 'action.retire',
  [ActionType.ApproveShare]: 'action.approveShare',
  [ActionType.ApproveExternal]: 'action.approveExternal',
  [ActionType.Suspend]: 'action.suspend',
  [ActionType.EndAccess]: 'action.endAccess',
};

export const ADMIN_ROLE_LABEL: Record<AdminRole, TranslationKey> = {
  [AdminRole.PlatformAdmin]: 'adminRole.platform',
  [AdminRole.DomainAdmin]: 'adminRole.domainAdmin',
  [AdminRole.DomainOwner]: 'adminRole.domainOwner',
  [AdminRole.InfoSec]: 'adminRole.infoSec',
  [AdminRole.Auditor]: 'adminRole.auditor',
  [AdminRole.DelegationOfficer]: 'adminRole.delegationOfficer',
  [AdminRole.AccessAdmin]: 'adminRole.accessAdmin',
};
