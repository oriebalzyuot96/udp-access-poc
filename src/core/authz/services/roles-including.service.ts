import { RoleStatus } from '../../data/enums/role-status.enum';
import type { UserPopulation } from '../../data/enums/user-population.enum';
import type { Role } from '../../data/interfaces/role.interface';
import type { DecisionContext } from '../interfaces/decision-context.interface';

/** The published roles that include a permission and are open to a population (AS-DEC-12, the "role that grants it"). */
export function rolesIncluding(permissionKey: string, population: UserPopulation, ctx: DecisionContext): Role[] {
  return ctx.roles.filter(
    (r) => r.status === RoleStatus.Published && r.population === population && ctx.sel.rolePermissions(r).includes(permissionKey),
  );
}
