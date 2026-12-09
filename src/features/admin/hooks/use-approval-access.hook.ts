import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { mayDecide, mayWithdraw } from '../../../core/data/services/approval-rules.service';
import { useSession } from '../../../core/session/providers/SessionProvider';

/** What the signed-in person may do with an approval item: the page permission and the B.5 step rule together. */
export function useApprovalAccess() {
  const { person } = useSession();
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const decides = can(PageKey.AdminApprovals, ActionType.Approve);
  return {
    person,
    /** Items of the person's domains; platform items are seen by those who see every domain. */
    inScope: (a: Approval): boolean => inScope(a.domain) || mayDecide(a, person),
    canDecide: (a: Approval): boolean => decides && mayDecide(a, person),
    canRequestChanges: (a: Approval): boolean => can(PageKey.AdminApprovals, ActionType.RequestChanges) && mayDecide(a, person),
    canReject: (a: Approval): boolean => can(PageKey.AdminApprovals, ActionType.Reject) && mayDecide(a, person),
    canWithdraw: (a: Approval): boolean => can(PageKey.AdminApprovals, ActionType.Withdraw) && mayWithdraw(a, person?.id),
  };
}
