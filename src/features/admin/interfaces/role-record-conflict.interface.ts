import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';

/** A same-record conflict inside a role and what enforces it at run time (AS-ROL-05). */
export interface RoleRecordConflict {
  rule: ConflictRule;
  /** Attached policies that also handle it (decision step 7). The declared rule itself is decision step 8. */
  policies: string[];
}
