import type { ReasonCode } from '../../data/enums/reason-code.enum';

/** What a message is built from: the reason of the failed step and, when known, the role or policy behind it. */
export interface DecisionFailure {
  reason: ReasonCode;
  /** A role that would allow the action (named to staff by its display name). */
  roleId?: string | null;
  /** The failed policy: its own bilingual message is shown (step 7). */
  policyId?: string | null;
}
