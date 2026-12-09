import { Exposure } from '../../data/enums/exposure.enum';
import { Portal } from '../../data/enums/portal.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import type { Person } from '../../data/interfaces/person.interface';
import type { DecisionContext } from '../interfaces/decision-context.interface';
import type { TaskCheck } from '../interfaces/task-check.interface';
import type { TaskCheckRow } from '../interfaces/task-check-row.interface';
import { assuranceMeets, grantsOf } from './grants.service';
import { rolesIncluding } from './roles-including.service';

/**
 * Checks every permission of a business task at once, as the BFF does before a screen opens (AS-TSK-09):
 * steps 0 to 4 of the decision order, without a record. Each API call is still checked by its own service.
 */
export function checkTask(
  person: Person,
  permissions: { required: string[]; optional: string[] },
  portal: Portal,
  actingFor: string | null,
  ctx: DecisionContext,
): TaskCheck {
  const { sel } = ctx;
  const delegation = actingFor ? sel.activeDelegation(person.id, actingFor) : undefined;
  const actingFails = Boolean(actingFor) && !delegation;
  const grants = grantsOf(person, ctx, delegation?.roleId ?? null);
  const exposure = portal === Portal.Admin ? Exposure.Internal : Exposure.External;

  const row = (permissionKey: string, required: boolean): TaskCheckRow => {
    const permission = sel.findPermission(permissionKey);
    const grant = grants.find((g) => sel.rolePermissions(g.role).includes(permissionKey));
    const reason = !permission
      ? ReasonCode.TokenInvalid
      : (assuranceMeets(person, permission.sensitivity) ??
        (!permission.exposure.includes(exposure) ? ReasonCode.ChannelNotAllowed : null) ??
        (actingFails ? ReasonCode.EstablishmentNotDelegated : null) ??
        (grant ? null : ReasonCode.MissingPermission));
    return {
      permissionKey,
      required,
      domain: permissionKey.split(':')[0] ?? '',
      allowed: reason === null,
      reason,
      grantedBy: grant?.role.id ?? null,
      wouldGrant: grant ? [] : rolesIncluding(permissionKey, person.population, ctx),
    };
  };

  const rows = [
    ...permissions.required.map((k) => row(k, true)),
    ...permissions.optional.filter((k) => !permissions.required.includes(k)).map((k) => row(k, false)),
  ];
  const first = rows.find((r) => r.required && !r.allowed);
  return {
    rows,
    allowed: !first,
    failure: first?.reason ? { reason: first.reason, roleId: first.wouldGrant[0]?.id ?? null } : null,
  };
}
