import { Assurance } from '../../data/enums/assurance.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { ScopeKind } from '../../data/enums/scope-kind.enum';
import { Sensitivity } from '../../data/enums/sensitivity.enum';
import { UserPopulation } from '../../data/enums/user-population.enum';
import type { Person } from '../../data/interfaces/person.interface';
import type { Scope } from '../../data/interfaces/scope.interface';
import type { DecisionContext } from '../interfaces/decision-context.interface';
import type { Grant } from '../interfaces/grant.interface';

const EVERYWHERE: Scope = { kind: ScopeKind.Everywhere, regions: [] };

/**
 * The grants in effect for a person (decision step 4): a staff member's assignments of published roles,
 * or a customer's platform roles plus the role delegated by the establishment acted for (step 3).
 */
export function grantsOf(person: Person, ctx: DecisionContext, delegatedRoleId: string | null): Grant[] {
  const { sel } = ctx;
  const grants: Grant[] = [];
  if (person.population === UserPopulation.Staff) {
    for (const a of sel.assignmentsOf(person.id)) {
      const role = sel.publishedRole(a.roleId);
      if (role && sel.inEffect(a)) grants.push({ id: a.id, role, scope: a.scope });
    }
  } else {
    for (const id of person.platformRoles) {
      const role = sel.publishedRole(id);
      if (role) grants.push({ id: `platform:${id}`, role, scope: EVERYWHERE });
    }
    const delegated = delegatedRoleId ? sel.publishedRole(delegatedRoleId) : undefined;
    if (delegated) grants.push({ id: `delegated:${delegated.id}`, role: delegated, scope: EVERYWHERE });
  }
  return grants;
}

/** Step 0: the sign-in assurance must meet the permission's sensitivity (MFA for staff, SOP2+ for customers). */
export function assuranceMeets(person: Person, sensitivity: Sensitivity): ReasonCode | null {
  if (sensitivity !== Sensitivity.High) return null;
  if (person.population === UserPopulation.Staff) return person.assurance === Assurance.Mfa ? null : ReasonCode.StepUpRequired;
  return person.assurance === Assurance.Sop2 || person.assurance === Assurance.Sop3 ? null : ReasonCode.UpgradeRequired;
}
