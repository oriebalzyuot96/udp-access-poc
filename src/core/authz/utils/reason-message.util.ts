import { ReasonCode } from '../../data/enums/reason-code.enum';
import { USER_MESSAGES } from '../constants/user-messages.constants';
import { MessageAudience } from '../enums/message-audience.enum';
import type { DecisionFailure } from '../interfaces/decision-failure.interface';
import type { UserMessageDeps } from '../interfaces/user-message-deps.interface';

/** The text a person sees for one failure (AS-DEC-15). Staff may be told the role that would allow it, by its display name. */
export function reasonMessage(failure: DecisionFailure, audience: MessageAudience, deps: UserMessageDeps): string {
  const entry = USER_MESSAGES[failure.reason];
  if (failure.reason === ReasonCode.PolicyFailed && failure.policyId) {
    const own = deps.policyMessage(failure.policyId);
    if (own) return deps.local(own);
  }
  if (audience === MessageAudience.Customer) return deps.t(entry.customer);
  const role = failure.roleId ? deps.roleName(failure.roleId) : undefined;
  return role && entry.staffWithRole ? deps.t(entry.staffWithRole, { role: deps.local(role) }) : deps.t(entry.staff);
}
