import type { CallResult } from './call-result.interface';
import type { ScenarioStep } from './scenario-step.interface';

export interface ScenarioStageProps {
  step: ScenarioStep;
  index: number;
  total: number;
  actorName: (id: string) => string;
  /** undefined: no call on this step; null: the call is running. */
  call: CallResult | null | undefined;
}
