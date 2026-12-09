import type { Domain } from '../../../core/data/enums/domain.enum';
import type { DecisionStep } from '../../../core/data/enums/decision-step.enum';
import type { Portal } from '../../../core/data/enums/portal.enum';
import type { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** Denials of one kind on one day (AS-RPT-03). */
export interface ReportDenial {
  id: string;
  date: string;
  domain: Domain;
  /** The service, by its name. */
  name: LocalText;
  portal: Portal;
  step: DecisionStep;
  reason: ReasonCode;
  count: number;
  /** A sample person refused, for the drill-down. */
  personId: string | null;
}
