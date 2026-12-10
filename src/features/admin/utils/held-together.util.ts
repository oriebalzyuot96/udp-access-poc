import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';

/**
 * AS-ROL-05: roles that the holders of this role usually also hold, where the two together would combine both sides of a
 * conflict rule. Only roles held by at least half of this role’s holders count as "commonly held together".
 */
export function heldTogetherConflicts(
  role: Role, permissions: string[], data: AccessData, roles: Role[], rolePermissions: (r: Role) => string[],
): { other: Role; rule: ConflictRule; share: number }[] {
  const holders = new Set(data.assignments.filter((a) => a.roleId === role.id && a.status !== AssignmentStatus.Ended).map((a) => a.personId));
  if (!holders.size) return [];
  const counts = new Map<string, number>();
  for (const a of data.assignments) if (holders.has(a.personId) && a.roleId !== role.id && a.status !== AssignmentStatus.Ended) counts.set(a.roleId, (counts.get(a.roleId) ?? 0) + 1);
  const out: { other: Role; rule: ConflictRule; share: number }[] = [];
  for (const [id, n] of counts) {
    const share = n / holders.size;
    const other = roles.find((r) => r.id === id);
    if (!other || share < 0.5) continue;
    const theirs = rolePermissions(other);
    for (const rule of data.conflicts) {
      const crosses = (permissions.includes(rule.first) && theirs.includes(rule.second)) || (permissions.includes(rule.second) && theirs.includes(rule.first));
      if (crosses) out.push({ other, rule, share });
    }
  }
  return out;
}
