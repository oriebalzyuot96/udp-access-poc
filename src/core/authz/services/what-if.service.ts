import { AssignmentSource } from '../../data/enums/assignment-source.enum';
import { RoleStatus } from '../../data/enums/role-status.enum';
import { ScopeKind } from '../../data/enums/scope-kind.enum';
import { UserPopulation } from '../../data/enums/user-population.enum';
import type { Person } from '../../data/interfaces/person.interface';
import { createSelectors } from '../../data/services/access.selectors';
import type { DecisionContext } from '../interfaces/decision-context.interface';

/**
 * Simulator what-if (B-15): a copy of the decision context in which a draft role is published and held by the person
 * (staff: an assignment in their own region; customers: a platform role). The store is never touched.
 */
export function applyWhatIfRole(ctx: DecisionContext, person: Person, roleId: string | null): { ctx: DecisionContext; person: Person } {
  if (!roleId) return { ctx, person };
  const roles = ctx.roles.map((r) => (r.id === roleId ? { ...r, status: RoleStatus.Published } : r));
  if (person.population !== UserPopulation.Staff) {
    return { ctx: { ...ctx, roles, sel: createSelectors(ctx.data, roles, ctx.sel.today) }, person: { ...person, platformRoles: [...person.platformRoles, roleId] } };
  }
  const scope = person.region ? { kind: ScopeKind.Region, regions: [person.region] } : { kind: ScopeKind.Everywhere, regions: [] };
  const data = {
    ...ctx.data,
    assignments: [...ctx.data.assignments, { id: `what-if:${roleId}`, personId: person.id, roleId, scope, source: AssignmentSource.Interim, start: ctx.sel.today, end: null }],
  };
  return { ctx: { ...ctx, data, roles, sel: createSelectors(data, roles, ctx.sel.today) }, person };
}
