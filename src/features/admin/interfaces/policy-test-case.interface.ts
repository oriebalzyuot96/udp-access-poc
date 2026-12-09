import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { PolicyOutcome } from '../enums/policy-outcome.enum';

/** An example the policy must decide as expected before it can be submitted (B.4 "Tests"). */
export interface PolicyTestCase {
  id: string;
  label: LocalText;
  /** Attribute key → value, e.g. { "record.status": "submitted" }. */
  inputs: Record<string, string>;
  expected: PolicyOutcome;
}
