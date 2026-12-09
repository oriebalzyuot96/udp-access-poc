import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { ScenarioOutcome } from './scenario-outcome.interface';
import type { ScenarioStep } from './scenario-step.interface';

/** One path through a flow, e.g. "Citizen, SOP3" or "Person cancels in UAE PASS". */
export interface ScenarioVariant {
  id: string;
  label: LocalText;
  outcome: ScenarioOutcome;
  steps: ScenarioStep[];
}
