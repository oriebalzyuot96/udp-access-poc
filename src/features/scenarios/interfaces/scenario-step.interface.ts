import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { StepKind } from '../enums/step-kind.enum';
import type { ScenarioCall } from './scenario-call.interface';

export interface ScenarioStep {
  /** Actor ids from public/data/{en,ar}/actors.json. */
  from: string;
  to: string;
  kind: StepKind;
  text: LocalText;
  /** Claims, parameters or values the step carries, shown as code. */
  data?: Record<string, string>;
  call?: ScenarioCall;
}
