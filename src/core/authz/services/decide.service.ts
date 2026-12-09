import { Assurance } from '../../data/enums/assurance.enum';
import { DecisionStep } from '../../data/enums/decision-step.enum';
import { Exposure } from '../../data/enums/exposure.enum';
import { OwnerKind } from '../../data/enums/owner-kind.enum';
import { Portal } from '../../data/enums/portal.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { RoleStatus } from '../../data/enums/role-status.enum';
import { ScopeKind } from '../../data/enums/scope-kind.enum';
import { Sensitivity } from '../../data/enums/sensitivity.enum';
import { StepResult } from '../../data/enums/step-result.enum';
import { UserPopulation } from '../../data/enums/user-population.enum';
import type { Person } from '../../data/interfaces/person.interface';
import type { ProtectedField } from '../../data/interfaces/protected-field.interface';
import type { Scope } from '../../data/interfaces/scope.interface';
import { scopeCovers } from '../../data/services/access.selectors';
import { DecideMode } from '../enums/decide-mode.enum';
import type { DecisionInput } from '../interfaces/decision-input.interface';
import type { StepTrace } from '../interfaces/step-trace.interface';
import type { Decision } from '../interfaces/decision.interface';
import type { Grant } from '../interfaces/grant.interface';
import type { DecisionContext } from '../interfaces/decision-context.interface';

const EVERYWHERE: Scope = { kind: ScopeKind.Everywhere, regions: [] };

function grantsOf(person: Person, ctx: DecisionContext, delegatedRoleId: string | null): Grant[] {
  const { sel } = ctx;
  const published = sel.publishedRole;
  const grants: Grant[] = [];
  if (person.population === UserPopulation.Staff) {
    for (const a of sel.assignmentsOf(person.id)) {
      const role = published(a.roleId);
      if (role && sel.inEffect(a)) grants.push({ id: a.id, role, scope: a.scope });
    }
  } else {
    for (const id of person.platformRoles) {
      const role = published(id);
      if (role) grants.push({ id: `platform:${id}`, role, scope: EVERYWHERE });
    }
    const delegated = delegatedRoleId ? published(delegatedRoleId) : undefined;
    if (delegated) grants.push({ id: `delegated:${delegated.id}`, role: delegated, scope: EVERYWHERE });
  }
  return grants;
}

function assuranceMeets(person: Person, sensitivity: Sensitivity): ReasonCode | null {
  if (sensitivity !== Sensitivity.High) return null;
  if (person.population === UserPopulation.Staff) return person.assurance === Assurance.Mfa ? null : ReasonCode.StepUpRequired;
  return person.assurance === Assurance.Sop2 || person.assurance === Assurance.Sop3 ? null : ReasonCode.UpgradeRequired;
}

export function decide(input: DecisionInput, ctx: DecisionContext): Decision {
  const { sel, data, roles } = ctx;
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

  // 0. Caller and token
  const stepUp = permission ? assuranceMeets(person, permission.sensitivity) : ReasonCode.TokenInvalid;
  push(DecisionStep.CallerAndToken, stepUp ? StepResult.Fail : StepResult.Pass, stepUp, [person.oid, person.assurance]);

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
    if (delegation) push(DecisionStep.ActingFor, StepResult.Pass, null, [delegation.id, actingFor]);
    else push(DecisionStep.ActingFor, StepResult.Fail, ReasonCode.EstablishmentNotDelegated, [actingFor]);
  }

  // 4. Grant
  const grants = grantsOf(person, ctx, delegatedRoleId);
  const including = grants.filter((g) => rolePermissions(g.role).includes(permissionKey));
  let nearestRole: string | null = null;
  if (stopped()) skip(DecisionStep.Grant);
  else if (including.length) push(DecisionStep.Grant, StepResult.Pass, null, including.map((g) => g.id));
  else {
    nearestRole = roles.find((r) => r.status === RoleStatus.Published && r.population === person.population && rolePermissions(r).includes(permissionKey))?.id ?? null;
    push(DecisionStep.Grant, StepResult.Fail, ReasonCode.MissingPermission, nearestRole ? [nearestRole] : []);
  }

  // 5. Scope (the same grant as step 4)
  const inScope = including.filter((g) => scopeCovers(g.scope, record.region));
  if (stopped()) skip(DecisionStep.Scope);
  else if (!including.length) push(DecisionStep.Scope, StepResult.Skipped);
  else if (inScope.length) push(DecisionStep.Scope, StepResult.Pass, null, [...inScope.map((g) => g.id), record.region]);
  else push(DecisionStep.Scope, StepResult.Fail, ReasonCode.OutOfScope, [record.region]);

  // 6. Ownership: customers only see what they or their establishment own
  if (stopped()) skip(DecisionStep.Ownership);
  else if (!resource?.owned || person.population === UserPopulation.Staff) push(DecisionStep.Ownership, StepResult.Skipped);
  else {
    const ownerSet = record.ownerKind === OwnerKind.Person ? [person.id] : actingFor && delegatedRoleId ? [actingFor] : [];
    const owns = ownerSet.includes(record.ownerId);
    push(DecisionStep.Ownership, owns ? StepResult.Pass : StepResult.Fail, owns ? null : ReasonCode.NotOwner, [record.ownerId]);
  }

  // 7. Policies
  const policies = data.policies.filter((p) => p.permission === permissionKey);
  const failing = policies.find((p) => record.status !== p.requiresStatus);
  if (stopped()) skip(DecisionStep.Policies);
  else if (!policies.length) push(DecisionStep.Policies, StepResult.Skipped);
  else if (failing) push(DecisionStep.Policies, StepResult.Fail, ReasonCode.PolicyFailed, [failing.id]);
  else push(DecisionStep.Policies, StepResult.Pass, null, policies.map((p) => p.id));

  // 8. Conflicts: the person used the first permission on this record
  const conflict = data.conflicts.find((c) => c.second === permissionKey && record.recordedBy === person.id);
  if (stopped()) skip(DecisionStep.Conflicts);
  else if (conflict) push(DecisionStep.Conflicts, StepResult.Fail, ReasonCode.SodViolation, [conflict.id]);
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
  push(DecisionStep.TraceAndAudit, StepResult.Record);

  return { allowed: !failed, unavailable, steps, masked, nearestRole };
}
