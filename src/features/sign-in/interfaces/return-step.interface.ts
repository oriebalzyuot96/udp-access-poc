import type { ReturnStepState } from '../enums/return-step-state.enum';

/** One thing that happens between UAE PASS and the open session. */
export interface ReturnStep {
  id: string;
  label: string;
  detail?: string;
  state: ReturnStepState;
}
