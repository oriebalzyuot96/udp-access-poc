import type { DecisionFailure } from './decision-failure.interface';
import type { TaskCheckRow } from './task-check-row.interface';

/** The result of checking a whole business task at once (AS-TSK-09): one denial for the first missing required permission. */
export interface TaskCheck {
  rows: TaskCheckRow[];
  allowed: boolean;
  failure: DecisionFailure | null;
}
