import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { UiTone } from '../../../shared/ui';

export interface ScenarioOutcome {
  tone: UiTone;
  text: LocalText;
}
