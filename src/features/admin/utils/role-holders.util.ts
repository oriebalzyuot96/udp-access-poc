import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import type { RoleHolders } from '../interfaces/role-holders.interface';

/** Holders of a role (or of the published role a new version replaces), on the given day. */
export function roleHolders(role: Role, data: AccessData, today: string): RoleHolders {
  const id = role.baseId ?? role.id;
  const staff = data.assignments.filter((a) => a.roleId === id && (a.end === null || a.end >= today)).length;
  const byType = data.people.some((p) => p.platformRoles.includes(id));
  const delegated = data.delegations.filter((d) => d.roleId === id && d.status === DelegationStatus.Active && d.validUntil >= today).length;
  const typed = byType ? data.people.filter((p) => p.platformRoles.includes(id)).length : 0;
  return { staff, byType, delegated, total: staff + delegated + typed };
}
