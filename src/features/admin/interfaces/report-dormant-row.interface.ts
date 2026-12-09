import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';

/** An assignment not used in 90 days or more (AS-RPT-04). */
export interface ReportDormantRow {
  assignment: Assignment;
  role: Role;
  lastUsed: string | null;
  /** Days since last use, or since the assignment started when never used. */
  days: number;
}
