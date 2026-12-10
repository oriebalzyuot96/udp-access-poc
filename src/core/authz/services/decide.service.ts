import { licenceValid } from '../../data/utils/licence-label.util';
import { DecisionStep } from '../../data/enums/decision-step.enum';
import { Exposure } from '../../data/enums/exposure.enum';
import { OwnerKind } from '../../data/enums/owner-kind.enum';
import { Portal } from '../../data/enums/portal.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { ScopeKind } from '../../data/enums/scope-kind.enum';
import { StepResult } from '../../data/enums/step-result.enum';
import { UserPopulation } from '../../data/enums/user-population.enum';
import type { ProtectedField } from '../../data/interfaces/protected-field.interface';
import type { Role } from '../../data/interfaces/role.interface';
import { scopeCovers } from '../../data/services/access.selectors';
import { DecideMode } from '../enums/decide-mode.enum';
import type { DecisionInput } from '../interfaces/decision-input.interface';
import type { StepTrace } from '../interfaces/step-trace.interface';
import type { Decision } from '../interfaces/decision.interface';
import type { DecisionContext } from '../interfaces/decision-context.interface';
import { assuranceMeets, grantsOf } from './grants.service';
import { publishedPoliciesFor } from './published-policies.service';
import { rolesIncluding } from './roles-including.service';

/**
 * The one decision order of SRS-SS-AUTHZ 5.4 (AS-DEC-03, AS-DEC-09). Service mode stops at the first failure;
 * explain mode (the simulator) runs every step and lists every failure (AS-DEC-11).
 */
export function decide(input: DecisionInput, ctx: DecisionContext): Decision {
  const { sel, data } = ctx;
  const { rolePermissions } = sel;
  const bundle = `bundle ${ctx.policyBundle}`;
  const { person, permissionKey, record, portal, actingFor, mode } = input;
  const permission = sel.findPermission(permissionKey);
  const resource = sel.findResource(record.resource);
  const steps: StepTrace[] = [];
  let failed = false;
  let unavailable = false;
  let masked: ProtectedField[] = [];

  const push = (step: DecisionStep, result: StepResult, reason: ReasonCode | null = null, evidence: string[] = []): void => {
    steps.push({ step, result, reason, evidence });
    if (result === StepResult.Fail || result === StepResult.Refuse) failed = true;
  };
  const stopped = (): boolean => failed && mode === DecideMode.Service;
  const skip = (step: DecisionStep): void => push(step, StepResult.Skipped);

  // 0. Caller and token. FRS-UDP-UM V1.0 UM-FR-038: a suspended or ended access to the UDP refuses every protected operation,
  // acting for an establishment included, even with a valid session at the identity provider (AC-UM-08, AC-UM-48).
  const hold = data.accessHolds?.find((h) => h.personId === person.id);
  const stepUp = hold ? (hold.ended ? ReasonCode.AccessEnded : ReasonCode.AccessSuspended) : permission ? assuranceMeets(person, permission.sensitivity) : ReasonCode.TokenInvalid;
  push(DecisionStep.CallerAndToken, stepUp ? StepResult.Fail : StepResult.Pass, stepUp, hold ? [person.oid, `udp-access:${hold.ended ? 'ended' : 'suspended'}`] : [person.oid, person.assurance]);

  // 1. Current inputs
  if (stopped()) skip(DecisionStep.CurrentInputs);
  else if (input.staleInputs) {
    unavailable = true;
    push(DecisionStep.CurrentInputs, StepResult.Refuse, ReasonCode.PolicyUnavailable, [bundle]);
  } else push(DecisionStep.CurrentInputs, StepResult.Pass, null, [bundle]);

  // 2. Portal resource group
  const exposure = portal === Portal.Admin ? Exposure.Internal : Exposure.External;
  if (stopped()) skip(DecisionStep.Portal);
  else if (permission?.exposure.includes(exposure)) push(DecisionStep.Portal, StepResult.Pass, null, [`portal:${portal}`]);
  else push(DecisionStep.Portal, StepResult.Fail, ReasonCode.ChannelNotAllowed, [`portal:${portal}`]);

  // 3. Acting-for
  let delegatedRoleId: string | null = null;
  if (stopped()) skip(DecisionStep.ActingFor);
  else if (!actingFor) push(DecisionStep.ActingFor, StepResult.Pass, null, ['self']);
  else {
    const delegation = sel.activeDelegation(person.id, actingFor);
    delegatedRoleId = delegation?.roleId ?? null;
    const est = sel.findEstablishment(actingFor);
    // FR-EST-05 / FR-CID-03: an expired or cancelled licence leaves the establishment read-only.
    const licenceOk = !est || licenceValid(est, sel.today) || permission?.action.startsWith('read') === true;
    if (delegation && !licenceOk) push(DecisionStep.ActingFor, StepResult.Fail, ReasonCode.LicenceInvalid, [actingFor, est ? `licence:${est.licenceStatus}` : '']);
    else if (delegation) push(DecisionStep.ActingFor, StepResult.Pass, null, [delegation.id, actingFor]);
    else push(DecisionStep.ActingFor, StepResult.Fail, ReasonCode.EstablishmentNotDelegated, [actingFor]);
  }

  // 4. Grant
  const grants = grantsOf(person, ctx, delegatedRoleId);
  const including = grants.filter((g) => rolePermissions(g.role).includes(permissionKey));
  let nearestRole: string | null = null;
  let nearest: Role | null = null;
  if (stopped()) skip(DecisionStep.Grant);
  else if (including.length) push(DecisionStep.Grant, StepResult.Pass, null, including.map((g) => g.id));
  else {
    // AS-DEC-12: no grant includes the permission, so name the roles that do and are open to the person's population.
    const candidates = rolesIncluding(permissionKey, person.population, ctx);
    nearest = candidates[0] ?? null;
    nearestRole = nearest?.id ?? null;
    push(DecisionStep.Grant, StepResult.Fail, ReasonCode.MissingPermission, candidates.map((r) => r.id));
  }

  // 5. Scope (the same grant as step 4)
  const inScope = including.filter((g) => scopeCovers(g.scope, record.region, { personRegion: person.region, sameSector: !!resource && resource.domain === g.role.domain }));
  if (stopped()) skip(DecisionStep.Scope);
  else if (!including.length && nearest) {
    // Explain mode runs every step even after a failure (AS-DEC-11): with no grant to test, the scope is checked on the
    // nearest role at its default scope, so fixing the role does not end in an unannounced scope denial.
    const kind = nearest.scopeTypes[0] ?? ScopeKind.OrgUnit;
    const covers = scopeCovers({ kind, regions: kind === ScopeKind.Region && person.region ? [person.region] : [] }, record.region, { personRegion: person.region, sameSector: !!resource && resource.domain === nearest.domain });
    push(DecisionStep.Scope, covers ? StepResult.Pass : StepResult.Fail, covers ? null : ReasonCode.OutOfScope, [`nearest:${nearest.id}`, `scope:${kind}`, record.region]);
  } else if (!including.length) push(DecisionStep.Scope, StepResult.Skipped);
  else if (inScope.length) push(DecisionStep.Scope, StepResult.Pass, null, [...inScope.map((g) => g.id), record.region]);
  else {
    // AS-DEC-12: the nearest grant includes the permission but fails scope.
    nearestRole = including[0]?.role.id ?? null;
    push(DecisionStep.Scope, StepResult.Fail, ReasonCode.OutOfScope, [...including.map((g) => g.id), record.region]);
  }

  // 6. Ownership: customers only see what they or their establishment own
  if (stopped()) skip(DecisionStep.Ownership);
  else if (!resource?.owned || person.population === UserPopulation.Staff) push(DecisionStep.Ownership, StepResult.Skipped);
  else {
    const ownerSet = record.ownerKind === OwnerKind.Person ? [person.id] : actingFor && delegatedRoleId ? [actingFor] : [];
    const owns = ownerSet.includes(record.ownerId);
    push(DecisionStep.Ownership, owns ? StepResult.Pass : StepResult.Fail, owns ? null : ReasonCode.NotOwner, [record.ownerId]);
  }

  // 7. Policies
  const policies = publishedPoliciesFor(data.policies, permissionKey);
  const failing = policies.find((p) => record.status !== p.requiresStatus);
  if (stopped()) skip(DecisionStep.Policies);
  else if (!policies.length) push(DecisionStep.Policies, StepResult.Skipped);
  else if (failing) push(DecisionStep.Policies, StepResult.Fail, ReasonCode.PolicyFailed, [failing.id, `status:${record.status}`]);
  else push(DecisionStep.Policies, StepResult.Pass, null, policies.map((p) => p.id));

  // 8. Conflicts: the person used the first permission on this record
  const conflict = data.conflicts.find((c) => c.second === permissionKey && record.recordedBy === person.id);
  if (stopped()) skip(DecisionStep.Conflicts);
  else if (conflict) push(DecisionStep.Conflicts, StepResult.Fail, ReasonCode.SodViolation, [conflict.id, record.id]);
  else push(DecisionStep.Conflicts, StepResult.Pass, null, data.conflicts.filter((c) => c.second === permissionKey).map((c) => c.id));

  // 9. Protected fields, after allow: masking is not a denial
  if (stopped()) skip(DecisionStep.ProtectedFields);
  else {
    const held = new Set(inScope.flatMap((g) => rolePermissions(g.role)));
    masked = (resource?.fields ?? []).filter((f) => !held.has(f.permission));
    if (!resource?.fields.length) push(DecisionStep.ProtectedFields, StepResult.Skipped);
    else if (masked.length) push(DecisionStep.ProtectedFields, StepResult.Mask, ReasonCode.FieldMasked, masked.map((f) => f.permission));
    else push(DecisionStep.ProtectedFields, StepResult.Pass, null, resource.fields.map((f) => f.permission));
  }

  // 10. Trace and audit: always recorded
  push(DecisionStep.TraceAndAudit, StepResult.Record, null, [bundle]);

  return { allowed: !failed, unavailable, steps, masked, nearestRole };
}
