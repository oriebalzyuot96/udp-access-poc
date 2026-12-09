import { DecisionStep } from '../../../core/data/enums/decision-step.enum';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import { StepResult } from '../../../core/data/enums/step-result.enum';
import type { Decision } from '../../../core/authz/interfaces/decision.interface';
import { PolicyOutcome } from '../enums/policy-outcome.enum';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import { evaluatePolicy } from './policy-evaluate.util';

/**
 * What-if for a draft policy (B-15): step 7 is decided again as if the draft were published, with the same evaluator
 * the policy editor tests with. The other steps are unchanged; nothing is saved.
 */
export function simulatorApplyDraftPolicy(decision: Decision, draft: PolicyDefinition, inputs: Record<string, string>): Decision {
  const outcome = evaluatePolicy(draft, inputs);
  const steps = decision.steps.map((s) => {
    if (s.step !== DecisionStep.Policies) return s;
    // A published version of the same policy is replaced by the draft.
    const others = s.evidence.filter((e) => e !== draft.id && !e.startsWith('status:'));
    if (outcome === PolicyOutcome.Deny) return { ...s, result: StepResult.Fail, reason: ReasonCode.PolicyFailed, evidence: [draft.id, `v${draft.version}`] };
    if (s.result === StepResult.Fail && others.length && s.evidence[0] !== draft.id) return s;
    return { ...s, result: StepResult.Pass, reason: null, evidence: [...others, draft.id] };
  });
  const allowed = !steps.some((s) => s.result === StepResult.Fail || s.result === StepResult.Refuse);
  return { ...decision, steps, allowed };
}
