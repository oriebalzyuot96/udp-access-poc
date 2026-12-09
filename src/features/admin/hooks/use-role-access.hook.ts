import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { Domain } from '../../../core/data/enums/domain.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';

/**
 * Who may build and change which roles (B.6.12, B.6.13, AS-ROL-01, AS-ROL-09): domain admins their own domain,
 * platform admins the platform roles. Everyone else reads, within their domain scope.
 */
export function useRoleAccess() {
  const { can } = usePermission();
  const { role, domains, inScope } = useAdminScope();
  const editable: Domain[] = role === AdminRole.PlatformAdmin ? [Domain.Platform] : role === AdminRole.DomainAdmin ? (domains ?? []) : [];
  const owns = (r: Role): boolean => editable.includes(r.domain);
  return {
    /** The domains this person builds roles in. */
    editable,
    inScope,
    canCreate: editable.length > 0 && can(PageKey.AdminRoles, ActionType.Create),
    canEdit: (r: Role): boolean => owns(r) && can(PageKey.AdminRoles, ActionType.Edit),
    canRetire: (r: Role): boolean => owns(r) && can(PageKey.AdminRoles, ActionType.Retire),
  };
}
