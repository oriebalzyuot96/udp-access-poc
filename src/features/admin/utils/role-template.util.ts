import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { ROLE_DOMAIN_SHORT } from '../constants/role-domain-short.constants';
import type { RoleTemplate } from '../interfaces/role-template.interface';

/** A blank role for the domain, owned by the person who starts it. */
export function blankRole(domain: Domain, personId: string): Role {
  const platform = domain === Domain.Platform;
  return {
    id: '',
    domain,
    name: { en: '', ar: '' },
    summary: { en: '', ar: '' },
    version: 1,
    status: RoleStatus.Draft,
    population: platform ? UserPopulation.Customer : UserPopulation.Staff,
    scopeTypes: platform ? [] : [ScopeKind.Region],
    owner: personId,
    tasks: [],
    extra: [],
    reasons: [],
    policies: [],
    createdBy: '',
    baseId: null,
  };
}

/** A role started from a template (AS-ROL-08): the domain's tasks whose id carries one of the template's verbs. */
export function roleFromTemplate(template: RoleTemplate, domain: Domain, data: AccessData, personId: string): Role {
  const short = ROLE_DOMAIN_SHORT[domain];
  const tasks = data.tasks.filter((t) => t.domain === domain && template.verbs.some((v) => t.id.split('.')[1]?.startsWith(v))).map((t) => t.id);
  const reads = template.directReads
    ? data.permissions.filter((p) => p.key.startsWith(`${domain}:`) && p.action === 'read').map((p) => p.key)
    : [];
  const fromTasks = new Set(tasks.flatMap((id) => data.tasks.find((t) => t.id === id)?.requires ?? []));
  const extra = reads.filter((k) => !fromTasks.has(k));
  return {
    ...blankRole(domain, personId),
    name: { en: `${short.en} ${template.name.en}`, ar: `${template.name.ar} ${short.ar}` },
    scopeTypes: domain === Domain.Platform ? [] : template.scopeTypes,
    tasks: [...tasks, ...template.platformTasks],
    extra,
    reasons: extra.map((permission) => ({ permission, note: { en: 'Reviewer template: reads only', ar: 'قالب المراجِع: قراءة فقط' } })),
  };
}
