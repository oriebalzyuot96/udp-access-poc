import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { IconName } from '../../../shared/ui';
import type { ScenarioGroup } from '../enums/scenario-group.enum';
import type { ScenarioVariant } from './scenario-variant.interface';

/** One flow of the SRS (public/data/{en,ar}/scenarios.json). */
export interface Scenario {
  id: string;
  group: ScenarioGroup;
  /** The SRS sections it covers. */
  srs: string;
  icon: IconName;
  title: LocalText;
  summary: LocalText;
  variants: ScenarioVariant[];
}
