import { DecisionStep } from '../../data/enums/decision-step.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { StepResult } from '../../data/enums/step-result.enum';
import type { MessageAudience } from '../enums/message-audience.enum';
import type { Decision } from '../interfaces/decision.interface';
import type { UserMessageDeps } from '../interfaces/user-message-deps.interface';
import { denialReference } from './denial-reference.util';
import { reasonMessage } from './reason-message.util';

/**
 * The single message a person sees for a decision: the first failed step, as a service stops there;
 * after an allow, the note about hidden fields; null when there is nothing to say.
 */
export function userMessage(decision: Decision, audience: MessageAudience, deps: UserMessageDeps): string | null {
  const failed = decision.steps.find((s) => s.result === StepResult.Fail || s.result === StepResult.Refuse);
  if (failed?.reason) {
    const text = reasonMessage(
      {
        reason: failed.reason,
        roleId: decision.nearestRole,
        policyId: failed.step === DecisionStep.Policies ? (failed.evidence[0] ?? null) : null,
      },
      audience,
      deps,
    );
    // NFR-12: a denial (not a 503 refusal) carries a reference for the service desk.
    return failed.result === StepResult.Fail ? `${text} ${deps.t('msg.reference', { ref: denialReference(decision) })}` : text;
  }
  if (decision.allowed && decision.masked.length) return reasonMessage({ reason: ReasonCode.FieldMasked }, audience, deps);
  return null;
}
