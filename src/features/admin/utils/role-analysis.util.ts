import { Domain } from '../../../core/data/enums/domain.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';
import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import type { Policy } from '../../../core/data/interfaces/policy.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { ROLE_OWNERSHIP_POLICY_ID } from '../constants/role-ownership-policy.constants';
import { ROLE_SAME_HOLDER_CONFLICTS } from '../constants/role-same-holder-conflicts.constants';
import type { RoleAnalysis } from '../interfaces/role-analysis.interface';
import type { RolePermissionLine } from '../interfaces/role-permission-line.interface';
import { policyAttachable, policyTargets } from './policy-targets.util';
import { roleRisk } from './role-risk.util';
import { taskScreens } from './role-task-screens.util';

const DOMAINS = new Set<string>(Object.values(Domain));
const isRead = (action: string | undefined): boolean => !!action && (action === 'read' || action.startsWith('read-'));
const isSameHolder = (rule: ConflictRule): boolean => ROLE_SAME_HOLDER_CONFLICTS.includes(rule) || (rule as ConflictRule & { kind?: string }).kind === 'same-holder';

/** Everything the role builder checks live, and the approver sees, for one role (B.6.13, AS-ROL-04..06, AS-OWN-06). */
export function analyzeRole(role: Role, data: AccessData): RoleAnalysis {
  const tasks = role.tasks.map((id) => data.tasks.find((t) => t.id === id)).filter((t): t is BusinessTask => !!t);
  const keySet = new Set<string>(role.extra);
  tasks.forEach((t) => t.requires.forEach((k) => keySet.add(k)));
  const keys = [...keySet].sort();
  const platformRole = role.domain === Domain.Platform;

  const lines: RolePermissionLine[] = keys.map((key) => {
    const permission = data.permissions.find((p) => p.key === key);
    const domain = key.split(':')[0] ?? '';
    const own = platformRole || domain === role.domain || domain === Domain.Platform;
    const shared = !own && isRead(permission?.action ?? key.split(':')[2]);
    const reason = role.reasons.find((r) => r.permission === key)?.note ?? null;
    return { key, permission, tasks: tasks.filter((t) => t.requires.includes(key)), direct: role.extra.includes(key), reason, shared, foreign: !own && !shared };
  });

  const levels = lines.map((l) => l.permission?.sensitivity).filter((s): s is Sensitivity => !!s);
  const ownerDomains = [...new Set(keys.map((k) => k.split(':')[0] ?? ''))].filter((d): d is Domain => DOMAINS.has(d) && d !== Domain.Platform);
  const holds = (rule: ConflictRule): boolean => keySet.has(rule.first) && keySet.has(rule.second);
  const all = [...data.conflicts, ...ROLE_SAME_HOLDER_CONFLICTS];
  const policyById = (id: string): Policy | undefined => data.policies.find((p) => p.id === id);

  const ownershipRequired =
    role.population === UserPopulation.Customer && lines.some((l) => !!data.resources.find((r) => r.key === (l.permission?.resource ?? l.key.split(':').slice(0, 2).join(':')))?.owned);
  const attachedIds = [...new Set([...(ownershipRequired ? [ROLE_OWNERSHIP_POLICY_ID] : []), ...role.policies])];
  const seen = new Set<string>();

  return {
    lines,
    keys,
    tasks,
    risk: roleRisk(levels, role.scopeTypes),
    infoSec: platformRole || (levels.includes(Sensitivity.High) && role.scopeTypes.includes(ScopeKind.Everywhere)),
    ownerDomains,
    sameHolder: all.filter((c) => holds(c) && isSameHolder(c)),
    sameRecord: data.conflicts
      .filter((c) => holds(c) && !isSameHolder(c))
      .map((rule) => ({ rule, policies: role.policies.filter((id) => policyTargets(policyById(id) ?? ({} as Policy)).some((k) => k === rule.first || k === rule.second)) })),
    fields: data.resources.flatMap((r) => r.fields).filter((f) => keySet.has(f.permission)),
    policies: attachedIds.map((id) => ({ id, name: policyById(id)?.name ?? null, locked: id === ROLE_OWNERSHIP_POLICY_ID && ownershipRequired })),
    attachable: data.policies.filter((p) => {
      if (seen.has(p.id) || !policyAttachable(p) || !policyTargets(p).some((k) => keySet.has(k))) return false;
      seen.add(p.id);
      return true;
    }),
    ownershipRequired,
    screens: tasks.map((task) => ({ task, screens: taskScreens(task) })),
    missingReasons: role.extra.filter((k) => !role.reasons.find((r) => r.permission === k)?.note.en.trim()),
  };
}
