import type { DecisionStep } from '../../data/enums/decision-step.enum';
import type { StepResult } from '../../data/enums/step-result.enum';
import type { ReasonCode } from '../../data/enums/reason-code.enum';

export interface StepTrace {
  step: DecisionStep;
  result: StepResult;
  reason: ReasonCode | null;
  /** Identifiers of the grant, policy, rule or delegation that decided the step. */
  evidence: string[];
}
