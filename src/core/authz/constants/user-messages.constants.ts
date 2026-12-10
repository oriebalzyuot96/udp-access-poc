import { ReasonCode } from '../../data/enums/reason-code.enum';
import type { UserMessageEntry } from '../interfaces/user-message-entry.interface';

/**
 * The message a person sees for each step of the decision order (SRS-SS-AUTHZ 5.4, AS-DEC-15, FRS-UDP-UM 12).
 * Only texts: never a permission key, a policy or rule id, a reason code or the trace.
 * Step 7 shows the failed policy's own message when it is known; msg.*.policy is the fallback.
 */
export const USER_MESSAGES: Record<ReasonCode, UserMessageEntry> = {
  [ReasonCode.TokenInvalid]: { staff: 'msg.staff.token', customer: 'msg.customer.token' },
  [ReasonCode.StepUpRequired]: { staff: 'msg.staff.stepUp', customer: 'msg.customer.upgrade' },
  [ReasonCode.UpgradeRequired]: { staff: 'msg.staff.stepUp', customer: 'msg.customer.upgrade' },
  [ReasonCode.PolicyUnavailable]: { staff: 'msg.unavailable', customer: 'msg.unavailable' },
  [ReasonCode.ChannelNotAllowed]: { staff: 'msg.staff.channel', customer: 'msg.customer.channel' },
  [ReasonCode.EstablishmentNotDelegated]: { staff: 'msg.staff.delegation', customer: 'msg.customer.delegation' },
  [ReasonCode.LicenceInvalid]: { staff: 'msg.staff.licence', customer: 'msg.customer.licence' },
  [ReasonCode.AccessSuspended]: { staff: 'msg.accessSuspended', customer: 'msg.accessSuspended' },
  [ReasonCode.AccessEnded]: { staff: 'msg.accessEnded', customer: 'msg.accessEnded' },
  [ReasonCode.MissingPermission]: { staff: 'msg.staff.role', staffWithRole: 'msg.staff.roleNamed', customer: 'msg.customer.role' },
  [ReasonCode.OutOfScope]: { staff: 'msg.staff.scope', staffWithRole: 'msg.staff.scopeNamed', customer: 'msg.customer.scope' },
  // A customer asking for a record he does not own is told it is not found (FRS-UDP-UM 12).
  [ReasonCode.NotOwner]: { staff: 'msg.staff.owner', customer: 'msg.customer.owner' },
  [ReasonCode.PolicyFailed]: { staff: 'msg.policy', customer: 'msg.policy' },
  [ReasonCode.SodViolation]: { staff: 'msg.conflict', customer: 'msg.conflict' },
  [ReasonCode.FieldMasked]: { staff: 'msg.staff.masked', customer: 'msg.customer.masked' },
};
